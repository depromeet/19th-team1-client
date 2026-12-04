// 잡으려는 실패: 채팅 화면이 상태(첫 진입 · 만드는 중 · 답변 · 실패 · 보내지 못한 질문)마다 시안과 다른 것을 그리거나,
// 버튼(보내기 · 다시 시도하기 · ⋯ 메뉴 · 새 대화)이 막혀야 할 때 열리고 열려야 할 때 막히는 것.
// 쿼리 훅 흐름은 chat-queries.test 가 보고, 여기는 그리기와 연결만 본다. 서버는 같은 가짜 서버(fetch 층)를 쓴다 (C-35)
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CHAT_COPY } from '@/features/chat/chat-copy';
import { ANSWER_POLL_INTERVAL_MS } from '@/features/chat/chat-queries';
import { buildMessage, buildReference } from '@/features/chat/chat-test-data';
import { ChatScreen } from '@/features/chat/components/ChatScreen';
import {
  createFakeChatServer,
  type FakeChatState,
} from '@/features/chat/fake-chat-server';
import { MAX_QUESTION_LENGTH } from '@/features/chat/utils';
import { ROUTES } from '@/lib/routes';
import { createQueryWrapper } from '@/test-utils/query-wrapper';

let fake = createFakeChatServer();

const routerPush = vi.fn<(href: string) => void>();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: routerPush }),
}));

/** 가짜 서버의 기본 닉네임으로 인사한다 (CHAT-05) */
const GREETING = `하나님 ${CHAT_COPY.greeting}`;

function renderScreen(initial: Partial<FakeChatState> = {}) {
  fake = createFakeChatServer(initial);
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  render(<ChatScreen />, { wrapper: createQueryWrapper().wrapper });
  return { user };
}

const input = () =>
  screen.getByRole('textbox', { name: CHAT_COPY.placeholder });
const sendButton = () =>
  screen.getByRole('button', { name: CHAT_COPY.sendLabel });

const question = buildMessage({
  id: 1,
  role: 'USER',
  content: '회의록 템플릿',
});

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.stubGlobal('fetch', ((request, init) =>
    fake.fetch(request, init)) satisfies typeof fetch);
  // jsdom 은 dialog 의 showModal · close 가 없다 — open 속성만 바꾸는 흉내로 채운다
  HTMLDialogElement.prototype.showModal = vi.fn(function (
    this: HTMLDialogElement,
  ) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
  });
});

afterEach(() => {
  routerPush.mockReset();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('첫 진입 (CHAT-05)', () => {
  it('대화가 비었고 저장물이 있으면 내 정보의 닉네임으로 인사하고 보낼 수 있다', async () => {
    renderScreen();
    expect(await screen.findByText(GREETING)).toBeInTheDocument();
    expect(sendButton()).toBeEnabled();
  });

  it('저장물이 0개면 담기 안내를 보이고 입력 · 보내기를 막는다', async () => {
    renderScreen({ hasSavedItems: false });
    expect(
      await screen.findByText(/꺼내볼 정보가 아직 없네요/),
    ).toBeInTheDocument();
    expect(input()).toBeDisabled();
    expect(sendButton()).toBeDisabled();
  });
});

describe('질문 보내기', () => {
  it('보내면 만드는 중 안내와 함께 입력을 막고, 답변이 오면 관련 저장물을 새 탭 링크로 보인다', async () => {
    const { user } = renderScreen({ outcomes: ['GENERATING', 'DONE'] });
    await user.type(await screen.findByRole('textbox'), '  회의록 템플릿  ');
    await user.click(sendButton());

    expect(
      await screen.findByText(CHAT_COPY.answerLoading),
    ).toBeInTheDocument();
    expect(screen.getByText('회의록 템플릿')).toBeInTheDocument();
    expect(input()).toBeDisabled();

    await vi.advanceTimersByTimeAsync(ANSWER_POLL_INTERVAL_MS * 2);
    const link = await screen.findByRole('link', {
      name: /노션 회의록 템플릿/,
    });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByText(CHAT_COPY.answerLoading)).not.toBeInTheDocument();
    expect(input()).toBeEnabled();
  });

  it('500자가 차면 안내 배지를 보이고 더 입력되지 않는다', async () => {
    const { user } = renderScreen();
    await user.click(await screen.findByRole('textbox'));
    await user.paste('가'.repeat(MAX_QUESTION_LENGTH + 10));

    expect(input()).toHaveValue('가'.repeat(MAX_QUESTION_LENGTH));
    expect(screen.getByText(CHAT_COPY.questionTooLong)).toBeInTheDocument();
  });

  it('응답을 못 받았고 서버에도 없던 질문은 실패 안내와 [다시 시도하기]로 다시 보낸다', async () => {
    const { user } = renderScreen({ dropNextSend: 'beforeSave' });
    await user.type(await screen.findByRole('textbox'), '회의록 템플릿');
    await user.click(sendButton());

    expect(await screen.findByText(CHAT_COPY.answerFailed)).toBeInTheDocument();
    expect(screen.getByText('회의록 템플릿')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: CHAT_COPY.retry }));
    expect(
      await screen.findByText(CHAT_COPY.answerLoading),
    ).toBeInTheDocument();
    expect(
      fake.state.messages.filter((item) => item.role === 'USER'),
    ).toHaveLength(1);
  });
});

describe('실패 (CHAT-06)', () => {
  it('그 밖의 오류는 [다시 시도하기]로 같은 자리에서 다시 만든다', async () => {
    const { user } = renderScreen({
      messages: [
        question,
        buildMessage({
          id: 2,
          status: 'FAILED',
          failCode: 'ERROR',
          retryable: true,
          content: '',
        }),
      ],
      outcomes: ['GENERATING'],
    });
    await user.click(
      await screen.findByRole('button', { name: CHAT_COPY.retry }),
    );

    expect(
      await screen.findByText(CHAT_COPY.answerLoading),
    ).toBeInTheDocument();
    expect(screen.queryByText(CHAT_COPY.answerFailed)).not.toBeInTheDocument();
  });

  it('하루 사용량 초과는 안내만 보이고 [다시 시도하기]가 없다', async () => {
    renderScreen({
      messages: [
        question,
        buildMessage({
          id: 2,
          status: 'FAILED',
          failCode: 'LIMIT_EXCEEDED',
          content: '',
        }),
      ],
    });
    expect(
      await screen.findByText(CHAT_COPY.limitExceeded),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: CHAT_COPY.retry }),
    ).not.toBeInTheDocument();
  });
});

describe('답변 (CHAT-02)', () => {
  it('답변에 쓴 것 먼저, 그 밖은 "관련자료" 아래 · 메모 뱃지 · 삭제 · 열 수 없는 주소는 링크가 아니다', async () => {
    renderScreen({
      hasProcessingItems: true,
      messages: [
        question,
        buildMessage({
          id: 2,
          content: '**찾았어요.**',
          references: [
            buildReference({ savedItemId: 1, title: '쓴 것' }),
            buildReference({ savedItemId: 2, title: '메모만', memoOnly: true }),
            buildReference({
              savedItemId: 3,
              deleted: true,
              title: null,
              originalUrl: null,
              memoOnly: false,
            }),
            buildReference({
              savedItemId: 4,
              title: '위험한 주소',
              originalUrl: 'javascript:alert(1)',
            }),
            buildReference({ savedItemId: 5, title: '관련만', cited: false }),
          ],
        }),
      ],
    });

    const heading = await screen.findByRole('heading', {
      name: CHAT_COPY.relatedLabel,
    });
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      expect.stringContaining('쓴 것'),
      expect.stringContaining('메모만'),
      expect.stringContaining('관련만'),
    ]);
    // "관련자료" 글자는 답변에 쓴 것 뒤, 그 밖의 것 앞에 있다
    expect(
      heading.compareDocumentPosition(links[2] ?? heading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      heading.compareDocumentPosition(links[1] ?? heading) &
        Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: /메모만/ })).toHaveTextContent(
      CHAT_COPY.memoBadge,
    );
    expect(screen.getByText(CHAT_COPY.deletedItem)).toBeInTheDocument();
    // 열 수 없는 주소는 제목만 보이고, 주소 없는 <a> 로도 그리지 않는다
    expect(screen.getByText('위험한 주소').closest('a')).toBeNull();
    expect(screen.getByText(CHAT_COPY.deletedItem).closest('a')).toBeNull();
    expect(screen.getByText(CHAT_COPY.processingNotice)).toBeInTheDocument();
  });

  it('관련 저장물을 누르면 그 저장물의 원문 열기(S-4)를 채팅에서 연 것으로 보낸다', async () => {
    const { user } = renderScreen({
      messages: [
        question,
        buildMessage({
          id: 2,
          content: '**찾았어요.**',
          references: [buildReference({ savedItemId: 9, title: '쓴 것' })],
        }),
      ],
    });
    const link = await screen.findByRole('link', { name: /쓴 것/ });
    // jsdom 은 새 탭 이동을 하지 못한다 — 이동만 막고 누른 일은 그대로 둔다
    link.addEventListener('click', (event) => event.preventDefault());
    await user.click(link);

    await waitFor(() => expect(fake.state.opens).toEqual(['9 CHAT']));
  });
});

describe('⋯ 메뉴 (CHAT-07)', () => {
  it('하루 질문 한도를 보이고, 확인 창을 거쳐 대화를 비운다', async () => {
    const { user } = renderScreen({
      messages: [question, buildMessage({ id: 2 })],
      used: 5,
    });
    await user.click(
      await screen.findByRole('button', { name: CHAT_COPY.moreLabel }),
    );

    expect(screen.getByText('5/30')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: CHAT_COPY.startNewChat }),
    );
    const dialog = screen.getByRole('dialog', {
      name: CHAT_COPY.newChatConfirmTitle,
    });
    await user.click(
      within(dialog).getByRole('button', { name: CHAT_COPY.startNewChat }),
    );

    expect(await screen.findByText(GREETING)).toBeInTheDocument();
    expect(fake.state.calls).toContain('POST /api/v1/chats');
  });

  it('답변을 만드는 동안은 [새 대화 시작하기]가 꺼져 있다', async () => {
    const { user } = renderScreen({
      messages: [
        question,
        buildMessage({ id: 2, status: 'GENERATING', content: '' }),
      ],
    });
    await user.click(
      await screen.findByRole('button', { name: CHAT_COPY.moreLabel }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: CHAT_COPY.startNewChat }),
      ).toBeDisabled(),
    );
  });
});

describe('동의 철회 (COMMON-03)', () => {
  const failedAnswer = buildMessage({
    id: 2,
    status: 'FAILED',
    failCode: 'ERROR',
    retryable: true,
    content: '',
  });

  it('철회했으면 이전 대화는 보이고, 입력창은 꺼지고 칸 문구가 바뀌며, [다시 동의하기]는 개인정보 및 데이터 관리로 간다', async () => {
    const { user } = renderScreen({
      messages: [question, buildMessage({ id: 2, content: '**찾았어요.**' })],
      myInfo: { nickname: '하나', aiTransferAgreed: false },
    });

    expect(
      await screen.findByText(CHAT_COPY.consentWithdrawnNotice),
    ).toBeInTheDocument();
    expect(screen.getByText('회의록 템플릿')).toBeInTheDocument();
    expect(
      screen.getByRole('textbox', {
        name: CHAT_COPY.consentWithdrawnPlaceholder,
      }),
    ).toBeDisabled();
    expect(sendButton()).toBeDisabled();

    await user.click(screen.getByRole('button', { name: CHAT_COPY.reagree }));
    expect(routerPush).toHaveBeenCalledWith(ROUTES.mypagePrivacy);
  });

  it('철회 중에 [다시 시도하기]를 누르면 다시 묻지 않고 안내 창을 띄운다', async () => {
    const { user } = renderScreen({
      messages: [question, failedAnswer],
      myInfo: { nickname: '하나', aiTransferAgreed: false },
    });
    await screen.findByText(CHAT_COPY.consentWithdrawnNotice);
    await user.click(screen.getByRole('button', { name: CHAT_COPY.retry }));

    const dialog = screen.getByRole('dialog', {
      name: CHAT_COPY.consentRequiredTitle,
    });
    expect(fake.state.calls.some((call) => call.endsWith('/retry'))).toBe(
      false,
    );
    await user.click(
      within(dialog).getByRole('button', { name: CHAT_COPY.reagree }),
    );
    expect(routerPush).toHaveBeenCalledWith(ROUTES.mypagePrivacy);
  });

  it('다른 곳에서 철회해 다시 묻기가 403 이면 실패 토스트 대신 철회 화면으로 바뀐다', async () => {
    const { user } = renderScreen({ messages: [question, failedAnswer] });
    const retryButton = await screen.findByRole('button', {
      name: CHAT_COPY.retry,
    });
    fake.state.myInfo = { nickname: '하나', aiTransferAgreed: false };
    await user.click(retryButton);

    expect(
      await screen.findByText(CHAT_COPY.consentWithdrawnNotice),
    ).toBeInTheDocument();
    expect(screen.queryByText(CHAT_COPY.tryAgainLater)).not.toBeInTheDocument();
  });

  it('403 이 철회가 아니라 필수 약관 동의 남음이면 철회 화면 없이 실패 토스트를 띄운다', async () => {
    const { user } = renderScreen({
      messages: [question, failedAnswer],
      termsRequired: true,
    });
    await user.click(
      await screen.findByRole('button', { name: CHAT_COPY.retry }),
    );

    expect(
      await screen.findByText(CHAT_COPY.tryAgainLater),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(CHAT_COPY.consentWithdrawnNotice),
    ).not.toBeInTheDocument();
  });
});
