import { type MyInfo, myInfoSchema } from '@/features/auth/api/my-info';
import type { ChatMessage } from '@/features/chat/api/chat-message.schema';
import {
  buildDailyLimit,
  buildMessage,
  buildReference,
} from '@/features/chat/chat-test-data';
import { findGeneratingMessage, lastMessageId } from '@/features/chat/utils';

// 테스트용 가짜 채팅 서버 — 서버 「API 스펙 — 채팅 (초안)」 3절 상세와 6절 흐름, 관련 저장물의 원문 열기(컬렉션 S-4),
// 채팅이 쓰는 내 정보(인증 A-5 닉네임 · 동의 상태)만 흉내 낸다.
// 경로는 스펙 문서를 보고 따로 적는다(`CHAT_API` 를 쓰지 않음) — 웹 쪽 경로 오타를 잡으려고.
// `fetch` 자리에 넣으면 실제 `@/lib/api` 클라이언트(봉투 · 204 · 에러 코드 해석)를 그대로 지난다.

/** 만드는 중인 답변을 C-3 으로 부를 때마다 하나씩 꺼내 적용한다 */
export type FakeOutcome = 'GENERATING' | 'DONE' | 'ERROR';

export interface FakeChatState {
  hasSavedItems: boolean;
  messages: ChatMessage[];
  used: number;
  /** 비면 만드는 중인 답변은 그대로 GENERATING */
  outcomes: FakeOutcome[];
  /** 정리 전 · 정리 중인 저장물이 있나 */
  hasProcessingItems: boolean;
  /** 다음 C-2 가 응답 없이 끊긴다 — 저장하기 전(`beforeSave`)이나 저장한 뒤(`afterSave`) */
  dropNextSend: 'beforeSave' | 'afterSave' | null;
  /** 다음 C-3 은 응답 없이 끊긴다 */
  dropNextPoll: boolean;
  /** 받은 요청 `METHOD /경로` */
  calls: string[];
  /** 받은 원문 열기(S-4) `저장물 id 누른 곳` */
  opens: string[];
  /** 내 정보(A-5) — 동의를 철회했으면 질문 · 다시 묻기가 403 이다 */
  myInfo: Pick<MyInfo, 'nickname' | 'aiTransferAgreed'>;
  /** 필수 약관 동의가 남았다 — 철회가 아니어도 질문 · 다시 묻기가 같은 403 이다 */
  termsRequired: boolean;
}

export const FAKE_DAILY_LIMIT = 30;
const FAKE_CHAT_ID = 7;

function json(status: number, body: unknown) {
  return new Response(body === null ? null : JSON.stringify(body), { status });
}

function error(status: number, code: string) {
  return json(status, { code, message: code });
}

function contentOf(body: unknown) {
  return typeof body === 'object' && body !== null && 'content' in body
    ? String(body.content)
    : '';
}

function applyOutcome(message: ChatMessage, outcome: FakeOutcome) {
  if (outcome === 'DONE')
    return buildMessage({
      id: message.id,
      content: '**찾았어요.**',
      references: [buildReference()],
    });
  if (outcome === 'ERROR')
    return buildMessage({
      id: message.id,
      status: 'FAILED',
      failCode: 'ERROR',
      retryable: true,
      content: '',
    });
  return message;
}

export function createFakeChatServer(initial: Partial<FakeChatState> = {}) {
  const state: FakeChatState = {
    hasSavedItems: true,
    messages: [],
    used: 0,
    outcomes: [],
    hasProcessingItems: false,
    dropNextSend: null,
    dropNextPoll: false,
    calls: [],
    opens: [],
    myInfo: { nickname: '하나', aiTransferAgreed: true },
    termsRequired: false,
    ...initial,
  };
  let nextId = Math.max(0, ...state.messages.map((item) => item.id)) + 1;

  const dailyLimit = () =>
    buildDailyLimit({ used: state.used, limit: FAKE_DAILY_LIMIT });

  const setMessage = (message: ChatMessage) => {
    state.messages = state.messages.map((item) =>
      item.id === message.id ? message : item,
    );
  };

  const findMessage = (id: string | undefined) =>
    state.messages.find((item) => item.id === Number(id));

  function getChat() {
    return json(200, {
      data: {
        chatId: state.messages.length > 0 ? FAKE_CHAT_ID : null,
        hasSavedItems: state.hasSavedItems,
        hasProcessingItems: state.hasProcessingItems,
        dailyLimit: dailyLimit(),
        messages: state.messages,
        hasMore: false,
      },
    });
  }

  function getMyInfo() {
    return json(200, {
      data: myInfoSchema.parse({
        memberId: 1,
        loginProvider: 'KAKAO',
        email: null,
        joinedAt: '2026-12-01T00:00:00Z',
        termsAgreementRequired: state.termsRequired,
        ...state.myInfo,
      }),
    });
  }

  function sendQuestion(body: unknown) {
    if (!state.myInfo.aiTransferAgreed || state.termsRequired)
      return error(403, 'AUTH_TERMS_AGREEMENT_REQUIRED');
    if (findGeneratingMessage(state.messages))
      return error(409, 'CHAT_ANSWER_IN_PROGRESS');
    if (!state.hasSavedItems) return error(409, 'CHAT_NO_SAVED_ITEM');
    if (state.dropNextSend === 'beforeSave') {
      state.dropNextSend = null;
      throw new TypeError('Failed to fetch');
    }
    const limited = state.used >= FAKE_DAILY_LIMIT;
    const question = buildMessage({
      id: nextId++,
      role: 'USER',
      content: contentOf(body),
    });
    const answer = buildMessage({
      id: nextId++,
      status: limited ? 'FAILED' : 'GENERATING',
      failCode: limited ? 'LIMIT_EXCEEDED' : null,
      content: '',
    });
    if (!limited) state.used += 1;
    state.messages = [
      ...state.messages.map((item) => ({ ...item, retryable: false })),
      question,
      answer,
    ];
    if (state.dropNextSend === 'afterSave') {
      state.dropNextSend = null;
      throw new TypeError('Failed to fetch');
    }
    return json(201, {
      data: {
        chatId: FAKE_CHAT_ID,
        question,
        answer,
        dailyLimit: dailyLimit(),
        hasProcessingItems: state.hasProcessingItems,
      },
    });
  }

  function retryAnswer(id: string | undefined) {
    if (!state.myInfo.aiTransferAgreed || state.termsRequired)
      return error(403, 'AUTH_TERMS_AGREEMENT_REQUIRED');
    const target = findMessage(id);
    if (target === undefined) return error(404, 'CHAT_MESSAGE_NOT_FOUND');
    if (
      lastMessageId(state.messages) !== target.id ||
      target.failCode !== 'ERROR'
    )
      return error(409, 'CHAT_RETRY_NOT_ALLOWED');
    const message: ChatMessage = {
      ...target,
      status: 'GENERATING',
      failCode: null,
      retryable: false,
    };
    setMessage(message);
    state.used += 1;
    return json(200, {
      data: {
        message,
        dailyLimit: dailyLimit(),
        hasProcessingItems: state.hasProcessingItems,
      },
    });
  }

  function getMessage(id: string | undefined) {
    if (state.dropNextPoll) {
      state.dropNextPoll = false;
      throw new TypeError('Failed to fetch');
    }
    const target = findMessage(id);
    if (target === undefined) return error(404, 'CHAT_MESSAGE_NOT_FOUND');
    const outcome =
      target.status === 'GENERATING' ? state.outcomes.shift() : undefined;
    const message =
      outcome === undefined ? target : applyOutcome(target, outcome);
    setMessage(message);
    return json(200, {
      data: {
        message,
        dailyLimit: dailyLimit(),
        hasProcessingItems: state.hasProcessingItems,
      },
    });
  }

  function startNewChat() {
    if (findGeneratingMessage(state.messages))
      return error(409, 'CHAT_ANSWER_IN_PROGRESS');
    state.messages = [];
    return json(204, null);
  }

  function openItem(id: string | undefined, body: unknown) {
    if (typeof body !== 'object' || body === null || !('entryPath' in body))
      return error(400, 'INVALID_INPUT');
    state.opens.push(`${id} ${String(body.entryPath)}`);
    return json(204, null);
  }

  function handle(method: string, path: string, body: unknown) {
    state.calls.push(`${method} ${path}`);
    const retry = /^\/api\/v1\/chats\/current\/messages\/(\d+)\/retry$/.exec(
      path,
    );
    const message = /^\/api\/v1\/chats\/current\/messages\/(\d+)$/.exec(path);
    const open = /^\/api\/v1\/items\/(\d+)\/open$/.exec(path);

    if (method === 'GET' && path === '/api/v1/chats/current') return getChat();
    if (method === 'POST' && path === '/api/v1/chats/current/messages')
      return sendQuestion(body);
    if (method === 'POST' && retry) return retryAnswer(retry[1]);
    if (method === 'GET' && message) return getMessage(message[1]);
    if (method === 'POST' && path === '/api/v1/chats') return startNewChat();
    if (method === 'POST' && open) return openItem(open[1], body);
    if (method === 'GET' && path === '/api/v1/members/me') return getMyInfo();
    return error(404, 'NOT_FOUND');
  }

  const fetch: typeof globalThis.fetch = (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const rawBody = init === undefined ? undefined : init.body;
    const body: unknown =
      typeof rawBody === 'string' ? JSON.parse(rawBody) : undefined;
    const method = init === undefined ? 'GET' : (init.method ?? 'GET');
    try {
      return Promise.resolve(handle(method, url.pathname, body));
    } catch (cause) {
      return Promise.reject(
        cause instanceof Error ? cause : new Error(String(cause)),
      );
    }
  };

  return { state, fetch };
}
