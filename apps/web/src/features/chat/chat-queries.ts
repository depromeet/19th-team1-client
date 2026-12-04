import {
  type InfiniteData,
  type QueryClient,
  skipToken,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { z } from 'zod';

import {
  type CurrentChatPage,
  getCurrentChatSchema,
} from '@/features/chat/api/get-current-chat.schema';
import {
  getMessageSchema,
  type MessageResult,
} from '@/features/chat/api/get-message.schema';
import {
  CHAT_ENTRY_PATH,
  openItemSchema,
} from '@/features/chat/api/open-item.schema';
import { retryMessageSchema } from '@/features/chat/api/retry-message.schema';
import {
  sendMessageSchema,
  type SendMessageResult,
} from '@/features/chat/api/send-message.schema';
import {
  flattenMessages,
  hasQuestionAfter,
  lastMessageId,
} from '@/features/chat/utils';
import { ApiError } from '@/lib/api/api-error';
import { api } from '@/lib/api/client';

// 서버 「API 스펙 — 채팅 (초안)」 C-1 ~ C-5. 프리런칭은 회원당 대화가 하나라 `current` 로 부른다
export const CHAT_API = {
  current: '/chats/current',
  messages: '/chats/current/messages',
  message: (messageId: number) => `/chats/current/messages/${messageId}`,
  retry: (messageId: number) => `/chats/current/messages/${messageId}/retry`,
  newChat: '/chats',
} as const;

// 서버 「API 스펙 — 컬렉션」 S-4. 채팅에서 관련 저장물을 누르면 채팅 API 가 아니라 이것을 부른다 (채팅 스펙 4절)
export const ITEM_API = {
  open: (itemId: number) => `/items/${itemId}/open`,
} as const;

/** 한 번에 받을 메시지 수 — 서버 기본값과 같다 (최대 100) */
export const CHAT_PAGE_SIZE = 50;

/** 답변을 기다리는 동안 C-3 을 다시 부르는 간격. 스펙은 "2~3초마다" */
export const ANSWER_POLL_INTERVAL_MS = 2_000;

/**
 * 답변을 기다리는 최대 시간. 서버는 30초가 지나면 C-1 · C-3 을 읽는 순간 FAILED 로 준다 —
 * 그래도 못 받으면(연결이 계속 끊김) 여기서 멈추고 대화를 다시 받는다. 서버 제안 35~40초 (서버 답변 12/2 3번)
 */
export const ANSWER_POLL_LIMIT_MS = 40_000;
const ANSWER_POLL_MAX_ATTEMPTS = ANSWER_POLL_LIMIT_MS / ANSWER_POLL_INTERVAL_MS;

export const chatKeys = {
  all: ['chat'] as const,
  current: () => ['chat', 'current'] as const,
  /** 기다릴 답변이 없으면 null — 그때 쿼리는 꺼져 있다 */
  message: (messageId: number | null) =>
    ['chat', 'message', messageId] as const,
};

/** C-1 의 `before`. 첫 쪽(가장 최근)은 null */
type ChatPageParam = number | null;
const LATEST_PAGE: ChatPageParam = null;

type ChatData = InfiniteData<CurrentChatPage, ChatPageParam>;

// ── 캐시 고치기 ───────────────────────────────────────
// 보내기 · 다시 묻기 · 답변 도착은 C-1 을 다시 받지 않고 받은 메시지를 대화 캐시에 바로 넣는다.
// 첫 쪽(pages[0])이 가장 최근이라 새 메시지와 하루 한도는 거기에 둔다.

function updateLatestPage(
  queryClient: QueryClient,
  update: (page: CurrentChatPage) => CurrentChatPage,
) {
  queryClient.setQueryData<ChatData>(chatKeys.current(), (data) => {
    if (data === undefined) return data;
    const [latest, ...older] = data.pages;
    if (latest === undefined) return data;
    return { ...data, pages: [update(latest), ...older] };
  });
}

/** 같은 id 의 메시지를 바꿔 끼운다 — 다시 묻기는 새 말풍선이 아니라 같은 자리다 (C-4) */
function replaceMessage(
  queryClient: QueryClient,
  { message, dailyLimit, hasProcessingItems }: MessageResult,
) {
  queryClient.setQueryData<ChatData>(chatKeys.current(), (data) => {
    if (data === undefined) return data;
    return {
      ...data,
      pages: data.pages.map((page, index) => ({
        ...page,
        ...(index === 0 && { dailyLimit, hasProcessingItems }),
        messages: page.messages.map((item) =>
          item.id === message.id ? message : item,
        ),
      })),
    };
  });
}

function refetchChat(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: chatKeys.current() });
}

function cachedMessages(queryClient: QueryClient) {
  const data = queryClient.getQueryData<ChatData>(chatKeys.current());
  return data === undefined ? [] : flattenMessages(data.pages);
}

/** C-3 을 몇 번 불렀나(성공 + 실패) */
function pollAttempts(
  state: { dataUpdateCount: number; errorUpdateCount: number } | undefined,
) {
  if (state === undefined) return 0;
  return state.dataUpdateCount + state.errorUpdateCount;
}

// ── 조회 ─────────────────────────────────────────────

/** C-1 채팅 화면 불러오기. 첫 쪽이 가장 최근, `fetchNextPage` 가 더 앞의 메시지를 받는다 */
export function useCurrentChat() {
  return useInfiniteQuery({
    queryKey: chatKeys.current(),
    queryFn: ({ pageParam, signal }) =>
      api.get(CHAT_API.current, getCurrentChatSchema, {
        query: { before: pageParam, limit: CHAT_PAGE_SIZE },
        signal,
      }),
    initialPageParam: LATEST_PAGE,
    getNextPageParam: (page) => {
      const [oldest] = page.messages;
      return page.hasMore && oldest !== undefined ? oldest.id : null;
    },
  });
}

/**
 * C-3 답변 하나 다시 불러오기. 만드는 중인 답변의 id 를 넘기면 끝날 때까지 다시 부르고, 끝나면 대화 캐시에 넣는다.
 * 다시 들어왔을 때 마지막 답변이 GENERATING 이어도 같은 방법으로 이어 받는다 (W-04-1).
 * 기다릴 답변이 없으면 `null` 을 넘긴다.
 */
export function useAnswerPolling(messageId: number | null) {
  return useQuery({
    queryKey: chatKeys.message(messageId),
    queryFn:
      messageId === null
        ? skipToken
        : async ({ signal, client, queryKey }) => {
            const isLastAttempt =
              pollAttempts(client.getQueryState(queryKey)) + 1 >=
              ANSWER_POLL_MAX_ATTEMPTS;
            const result = await api
              .get(CHAT_API.message(messageId), getMessageSchema, { signal })
              .catch((error: unknown) => {
                // 404: 지금 대화의 메시지가 아니다(다른 곳에서 대화를 비움) — 대화를 다시 받으면 기다릴 답변이 없어져 멈춘다
                // 마지막 시도: 더 기다리지 않고 대화를 다시 받아 서버 판정(30초 FAILED)을 가져온다
                if (
                  isLastAttempt ||
                  (error instanceof ApiError && error.status === 404)
                )
                  void refetchChat(client);
                throw error;
              });
            // 대화 캐시가 답변의 정본이다 — 끝난 답변을 그 자리에 넣는다. 그러면 화면이 넘기는 id 가 null 이 되어 이 쿼리는 꺼진다
            if (result.message.status !== 'GENERATING')
              replaceMessage(client, result);
            else if (isLastAttempt) void refetchChat(client);
            return result;
          },
    // 상한까지 다시 부른다. 응답값으로 멈추면 첫 응답이 실패했을 때 다시 부르지 않으므로, 끝난 답변은 위의 id(null 이면 꺼짐)로 멈춘다
    refetchInterval: (query) =>
      pollAttempts(query.state) < ANSWER_POLL_MAX_ATTEMPTS
        ? ANSWER_POLL_INTERVAL_MS
        : false,
    // 기다리는 동안은 늘 서버 값을 본다
    staleTime: 0,
    gcTime: 0,
  });
}

// ── 변경 ─────────────────────────────────────────────

/**
 * 응답을 못 받아 질문이 저장됐는지 모를 때, C-1 로 확인해 보니 저장되지 않았다.
 * 이때만 같은 질문을 다시 보내도 된다 — 확인 없이 다시 보내면 같은 질문이 두 번 생긴다 (서버 답변 12/2 2번)
 */
export class QuestionNotSentError extends Error {
  readonly content: string;

  constructor(content: string, cause: unknown) {
    super('질문을 보내지 못했어요.', { cause });
    this.name = 'QuestionNotSentError';
    this.content = content;
  }
}

/** 서버가 질문을 저장했는지 응답만으로는 모르는 실패 — 연결 끊김 · 시간 초과 · 서버 오류 */
function isUnknownOutcome(error: unknown) {
  if (!(error instanceof ApiError)) return false;
  if (error.kind === 'network' || error.kind === 'timeout') return true;
  return error.kind === 'http' && error.status !== null && error.status >= 500;
}

type SendOutcome =
  | { kind: 'sent'; result: SendMessageResult }
  /** 응답은 못 받았지만 서버에 저장돼 있었다 — 대화 캐시는 이미 서버 상태다 */
  | { kind: 'synced' };

/**
 * C-2 질문 보내기. 받은 질문과 답변(보통 GENERATING)을 대화 끝에 붙인다.
 * 하루 한도를 넘어도 에러가 아니라 답변이 FAILED + LIMIT_EXCEEDED 로 온다.
 * 응답을 못 받으면 C-1 을 다시 받아, 저장됐으면 성공(`synced`)으로, 저장 안 됐으면 `QuestionNotSentError` 로 끝난다.
 * C-1 마저 못 받으면 원래 에러 그대로다 — 저장 여부를 모르니 화면은 다시 보내지 말고 대화를 다시 받게 한다.
 */
export function useSendQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (content: string, { client }): Promise<SendOutcome> => {
      const question = content.trim();
      const lastIdBefore = lastMessageId(cachedMessages(client));
      try {
        const result = await api.post(CHAT_API.messages, sendMessageSchema, {
          body: { content: question },
        });
        return { kind: 'sent', result };
      } catch (error) {
        if (
          !isUnknownOutcome(error) ||
          client.getQueryState(chatKeys.current()) === undefined
        )
          throw error;
        try {
          await client.refetchQueries(
            { queryKey: chatKeys.current() },
            { throwOnError: true },
          );
        } catch {
          throw error;
        }
        if (hasQuestionAfter(cachedMessages(client), lastIdBefore))
          return { kind: 'synced' };
        throw new QuestionNotSentError(question, error);
      }
    },
    onSuccess: (outcome) => {
      if (outcome.kind === 'synced') return;
      const { chatId, question, answer, dailyLimit, hasProcessingItems } =
        outcome.result;
      updateLatestPage(queryClient, (page) => ({
        ...page,
        chatId,
        dailyLimit,
        hasProcessingItems,
        messages: [...page.messages, question, answer],
      }));
    },
    // 서버가 막았으면(만드는 중 · 저장물 0개 · 동의 필요) 화면이 모르는 상태가 있다 — 다시 받아 맞춘다.
    // QuestionNotSentError 는 방금 확인해 대화가 이미 최신이다. 실패 안내는 화면이 mutation 의 error 로 그린다
    onError: (error) => {
      if (!(error instanceof QuestionNotSentError))
        void refetchChat(queryClient);
    },
  });
}

/** C-4 다시 묻기. 실패한 답변 id 로 부르고, 그 답변이 같은 자리에서 GENERATING 으로 돌아간다 */
export function useRetryAnswer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (messageId: number) =>
      api.post(CHAT_API.retry(messageId), retryMessageSchema),
    onSuccess: (result: MessageResult) => replaceMessage(queryClient, result),
    // 404(지금 대화의 메시지가 아님) · 409(다시 물을 수 없음)는 화면이 옛 대화를 보고 있다는 뜻이다
    onError: () => refetchChat(queryClient),
  });
}

/** C-5 새 대화 시작하기 (204). 지금 대화를 비운다 — 비운 대화는 다시 볼 수 없다 */
export function useStartNewChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post(CHAT_API.newChat, z.null()),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: chatKeys.all, type: 'inactive' });
      await refetchChat(queryClient);
    },
    // 409(답변을 만드는 중)면 화면이 모르는 답변이 있다 — 다시 받아 맞춘다
    onError: () => refetchChat(queryClient),
  });
}

/**
 * S-4 원문 열기 (204). 관련 저장물을 새 탭으로 연 뒤 보내 저장물을 확인으로 바꾼다 (CHAT-02 · INSIGHT-02).
 * 실패해도 원문은 이미 열려 있어 화면에 알리지 않는다 — 드물게 확인으로 바뀌지 않을 수 있다 (스펙 S-4 · PRD 4-3 제약)
 */
export function useOpenOriginal() {
  return useMutation({
    mutationFn: (savedItemId: number) =>
      api.post(ITEM_API.open(savedItemId), openItemSchema, {
        body: { entryPath: CHAT_ENTRY_PATH },
        keepalive: true,
      }),
  });
}
