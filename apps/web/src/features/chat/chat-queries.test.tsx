// 잡으려는 실패: 채팅 API 초안의 흐름(보내기 → 생성 중 → 답변/실패, 다시 묻기, 다시 들어오기, 새 대화)을
// 쿼리 훅이 실제 api 클라이언트를 지나며 대화 캐시에 잘못 반영하는 것.
// 서버 계약(봉투 · 201 실패 답변 · 204 · 에러 코드)이 위험이라 네트워크 층(fetch)을 흉내 낸다 (C-35)
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ChatMessage } from '@/features/chat/api/chat-message.schema';
import {
  ANSWER_POLL_INTERVAL_MS,
  ANSWER_POLL_LIMIT_MS,
  QuestionNotSentError,
  useAnswerPolling,
  useCurrentChat,
  useRetryAnswer,
  useSendQuestion,
  useStartNewChat,
} from '@/features/chat/chat-queries';
import { buildMessage } from '@/features/chat/chat-test-data';
import {
  createFakeChatServer,
  FAKE_DAILY_LIMIT,
} from '@/features/chat/fake-chat-server';
import { findGeneratingMessage, flattenMessages } from '@/features/chat/utils';
import { createQueryWrapper } from '@/test-utils/query-wrapper';

let fake = createFakeChatServer();

// ── 화면이 쓰는 방식 그대로 훅을 묶는다 ─────────────────────

function useChatFlow() {
  const chat = useCurrentChat();
  const messages = chat.data ? flattenMessages(chat.data.pages) : [];
  const waiting = findGeneratingMessage(messages);
  useAnswerPolling(waiting === null ? null : waiting.id);
  const latest = chat.data === undefined ? undefined : chat.data.pages[0];
  return {
    chat,
    messages,
    /** 첫 쪽(가장 최근) — 아직 못 받았으면 null */
    latest: latest ?? null,
    dailyLimit: latest === undefined ? null : latest.dailyLimit,
    send: useSendQuestion(),
    retry: useRetryAnswer(),
    startNewChat: useStartNewChat(),
  };
}

function renderChat() {
  return renderHook(useChatFlow, { wrapper: createQueryWrapper().wrapper });
}

async function renderLoadedChat() {
  const view = renderChat();
  await waitFor(() => expect(view.result.current.chat.isSuccess).toBe(true));
  return view;
}

const count = (call: string) =>
  fake.state.calls.filter((item) => item === call).length;

const statuses = (messages: ChatMessage[]) =>
  messages.map((message) => `${message.role}:${message.status}`);

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.stubGlobal('fetch', ((input, init) =>
    fake.fetch(input, init)) satisfies typeof fetch);
  fake = createFakeChatServer();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('채팅 쿼리 훅', () => {
  it('질문을 보내면 생성 중으로 붙고, 답변이 끝날 때까지 다시 불러 그 자리에 넣는다', async () => {
    fake.state.outcomes = ['GENERATING', 'DONE'];
    const { result } = await renderLoadedChat();

    act(() => result.current.send.mutate('  회의록 템플릿 있었지?  '));
    await waitFor(() =>
      expect(statuses(result.current.messages)).toEqual([
        'USER:DONE',
        'ASSISTANT:GENERATING',
      ]),
    );
    expect(result.current.messages[0]).toMatchObject({
      content: '회의록 템플릿 있었지?',
    });
    expect(result.current.dailyLimit).toMatchObject({ used: 1 });

    await act(() => vi.advanceTimersByTimeAsync(ANSWER_POLL_INTERVAL_MS));
    await waitFor(() =>
      expect(statuses(result.current.messages)).toEqual([
        'USER:DONE',
        'ASSISTANT:DONE',
      ]),
    );
    expect(result.current.messages[1]).toMatchObject({
      references: [expect.anything()],
    });

    // 끝난 뒤에는 더 부르지 않는다
    const polls = count('GET /api/v1/chats/current/messages/2');
    await act(() => vi.advanceTimersByTimeAsync(ANSWER_POLL_INTERVAL_MS * 3));
    expect(count('GET /api/v1/chats/current/messages/2')).toBe(polls);
  });

  it('하루 한도를 넘으면 에러가 아니라 실패한 답변이 붙고, 다시 부르지 않는다', async () => {
    fake.state.used = FAKE_DAILY_LIMIT;
    const { result } = await renderLoadedChat();

    act(() => result.current.send.mutate('질문'));
    await waitFor(() =>
      expect(result.current.messages.at(-1)).toMatchObject({
        status: 'FAILED',
        failCode: 'LIMIT_EXCEEDED',
        retryable: false,
      }),
    );
    expect(result.current.send.isError).toBe(false);
    expect(
      fake.state.calls.some((call) =>
        call.startsWith('GET /api/v1/chats/current/messages/'),
      ),
    ).toBe(false);
  });

  it('실패한 답변을 다시 물으면 새 말풍선 없이 같은 자리에서 답변으로 바뀐다', async () => {
    fake.state.outcomes = ['ERROR', 'GENERATING', 'DONE'];
    const { result } = await renderLoadedChat();

    act(() => result.current.send.mutate('질문'));
    await waitFor(() =>
      expect(result.current.messages.at(-1)).toMatchObject({
        status: 'FAILED',
        retryable: true,
      }),
    );

    // 실패 안내 자리가 로딩으로 바뀐다 — C-1 을 다시 받기 전, 다시 묻기 응답만으로
    act(() => result.current.retry.mutate(2));
    await waitFor(() =>
      expect(statuses(result.current.messages)).toEqual([
        'USER:DONE',
        'ASSISTANT:GENERATING',
      ]),
    );

    await act(() => vi.advanceTimersByTimeAsync(ANSWER_POLL_INTERVAL_MS));
    await waitFor(() =>
      expect(statuses(result.current.messages)).toEqual([
        'USER:DONE',
        'ASSISTANT:DONE',
      ]),
    );
    expect(result.current.messages.map((message) => message.id)).toEqual([
      1, 2,
    ]);
  });

  it('다시 들어왔을 때 마지막 답변이 만드는 중이면 이어서 받는다', async () => {
    fake = createFakeChatServer({
      messages: [
        buildMessage({ id: 1, role: 'USER', content: '질문' }),
        buildMessage({ id: 2, status: 'GENERATING', content: '' }),
      ],
      outcomes: ['DONE'],
    });
    const { result } = renderChat();

    await waitFor(() =>
      expect(statuses(result.current.messages)).toEqual([
        'USER:DONE',
        'ASSISTANT:DONE',
      ]),
    );
  });

  it('기다리는 답변을 처음 부를 때 연결이 끊겨도 멈추지 않고 다시 불러 받는다', async () => {
    fake = createFakeChatServer({
      messages: [
        buildMessage({ id: 1, role: 'USER', content: '질문' }),
        buildMessage({ id: 2, status: 'GENERATING', content: '' }),
      ],
      outcomes: ['DONE'],
      dropNextPoll: true,
    });
    const { result } = renderChat();
    await waitFor(() =>
      expect(fake.state.calls).toContain(
        'GET /api/v1/chats/current/messages/2',
      ),
    );

    await act(() => vi.advanceTimersByTimeAsync(ANSWER_POLL_INTERVAL_MS));
    await waitFor(() =>
      expect(statuses(result.current.messages)).toEqual([
        'USER:DONE',
        'ASSISTANT:DONE',
      ]),
    );
  });

  it('보내기 응답을 못 받았는데 서버에 저장돼 있으면 대화를 다시 받아 그대로 그린다', async () => {
    fake.state.dropNextSend = 'afterSave';
    fake.state.outcomes = ['DONE'];
    const { result } = await renderLoadedChat();

    act(() => result.current.send.mutate('질문'));
    await waitFor(() =>
      expect(result.current.send.data).toEqual({ kind: 'synced' }),
    );
    await waitFor(() =>
      expect(statuses(result.current.messages)).toEqual([
        'USER:DONE',
        'ASSISTANT:DONE',
      ]),
    );
  });

  it('보내기 응답을 못 받았고 저장도 안 됐으면 보내지 못한 질문으로 끝나고, 다시 보낼 수 있다', async () => {
    fake.state.dropNextSend = 'beforeSave';
    const { result } = await renderLoadedChat();

    act(() => result.current.send.mutate(' 질문 '));
    await waitFor(() =>
      expect(result.current.send.error).toBeInstanceOf(QuestionNotSentError),
    );
    expect(result.current.send.error).toMatchObject({ content: '질문' });
    expect(result.current.messages).toEqual([]);

    act(() => result.current.send.mutate('질문'));
    await waitFor(() =>
      expect(statuses(result.current.messages)).toEqual([
        'USER:DONE',
        'ASSISTANT:GENERATING',
      ]),
    );
  });

  it('정리 중 여부는 답변 응답으로 바뀌고, 대화를 다시 받지 않는다', async () => {
    fake.state.hasProcessingItems = true;
    fake.state.outcomes = ['GENERATING', 'DONE'];
    const { result } = await renderLoadedChat();

    act(() => result.current.send.mutate('질문'));
    await waitFor(() =>
      expect(result.current.messages.at(-1)).toMatchObject({
        status: 'GENERATING',
      }),
    );
    expect(result.current.latest).toMatchObject({ hasProcessingItems: true });

    // 답변을 기다리는 사이 정리가 끝났다
    fake.state.hasProcessingItems = false;
    await act(() => vi.advanceTimersByTimeAsync(ANSWER_POLL_INTERVAL_MS));
    await waitFor(() =>
      expect(result.current.messages.at(-1)).toMatchObject({ status: 'DONE' }),
    );
    expect(result.current.latest).toMatchObject({ hasProcessingItems: false });
    expect(count('GET /api/v1/chats/current')).toBe(1);
  });

  it('상한 시간까지 답변이 안 끝나면 더 부르지 않고 대화를 한 번 다시 받는다', async () => {
    const { result } = await renderLoadedChat();

    act(() => result.current.send.mutate('질문'));
    await waitFor(() =>
      expect(result.current.messages.at(-1)).toMatchObject({
        status: 'GENERATING',
      }),
    );
    for (
      let elapsed = 0;
      elapsed <= ANSWER_POLL_LIMIT_MS;
      elapsed += ANSWER_POLL_INTERVAL_MS
    )
      await act(() => vi.advanceTimersByTimeAsync(ANSWER_POLL_INTERVAL_MS));

    expect(count('GET /api/v1/chats/current/messages/2')).toBe(
      ANSWER_POLL_LIMIT_MS / ANSWER_POLL_INTERVAL_MS,
    );
    expect(count('GET /api/v1/chats/current')).toBe(2);
  });

  it('새 대화를 시작하면 대화가 비워진다', async () => {
    fake = createFakeChatServer({
      messages: [
        buildMessage({ id: 1, role: 'USER', content: '질문' }),
        buildMessage({ id: 2 }),
      ],
    });
    const { result } = await renderLoadedChat();
    expect(result.current.messages).toHaveLength(2);

    act(() => result.current.startNewChat.mutate());
    await waitFor(() => expect(result.current.messages).toEqual([]));
    expect(result.current.latest).toMatchObject({ chatId: null });
  });
});
