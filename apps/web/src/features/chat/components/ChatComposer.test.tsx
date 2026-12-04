// 잡으려는 실패: 긴 질문이 한 줄 칸에 갇힌다 · 여러 줄 칸으로 바뀔 때 쓰던 글이나 포커스를 잃는다 ·
// Enter 가 줄바꿈과 보내기를 거꾸로 한다 · 다 지운 뒤에도 여러 줄 칸에 남는다
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CHAT_COPY } from '@/features/chat/chat-copy';
import { ChatComposer } from '@/features/chat/components/ChatComposer';

// jsdom 은 글자 폭을 재지 않는다 — 10자를 넘으면 한 줄 칸이 넘친 것으로 친다
const OVERFLOW_AFTER = 10;
const longText = '가'.repeat(OVERFLOW_AFTER + 1);

const field = () =>
  screen.getByRole('textbox', { name: CHAT_COPY.placeholder });

function renderComposer() {
  const onSend = vi.fn<(question: string) => void>();
  const user = userEvent.setup();
  render(
    <ChatComposer
      disabled={false}
      placeholder={CHAT_COPY.placeholder}
      onSend={onSend}
    />,
  );
  return { user, onSend };
}

describe('여러 줄 입력창', () => {
  beforeEach(() => {
    vi.spyOn(
      HTMLInputElement.prototype,
      'scrollWidth',
      'get',
    ).mockImplementation(function (this: HTMLInputElement) {
      return this.value.length > OVERFLOW_AFTER ? 1 : 0;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('짧은 글은 한 줄 칸에서 쓴다', async () => {
    const { user } = renderComposer();
    await user.type(field(), '가'.repeat(OVERFLOW_AFTER));

    expect(field().tagName).toBe('INPUT');
  });

  it('한 줄 칸이 넘치면 여러 줄 칸으로 바뀌고, 쓴 글과 포커스를 이어 간다', async () => {
    const { user } = renderComposer();
    await user.type(field(), longText);

    expect(field().tagName).toBe('TEXTAREA');
    expect(field()).toHaveValue(longText);
    expect(field()).toHaveFocus();
  });

  it('여러 줄 칸에서 Shift+Enter 는 줄을 바꾸고 Enter 는 보낸 뒤 한 줄 칸으로 돌아온다', async () => {
    const { user, onSend } = renderComposer();
    await user.type(field(), longText);

    await user.keyboard('{Shift>}{Enter}{/Shift}나');
    expect(onSend).not.toHaveBeenCalled();
    expect(field()).toHaveValue(`${longText}\n나`);

    await user.keyboard('{Enter}');
    expect(onSend).toHaveBeenCalledWith(`${longText}\n나`);
    expect(field().tagName).toBe('INPUT');
    expect(field()).toHaveValue('');
  });

  it('여러 줄 칸의 글을 다 지우면 한 줄 칸으로 돌아오고 포커스를 이어 간다', async () => {
    const { user } = renderComposer();
    await user.type(field(), longText);
    await user.clear(field());

    expect(field().tagName).toBe('INPUT');
    expect(field()).toHaveFocus();
  });
});
