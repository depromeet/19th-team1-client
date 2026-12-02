// 잡으려는 실패: 아이콘만 있는 버튼이 이름 없이 그려지거나(C-42), 폼 안에서 제출 버튼으로 동작하거나, 받은 버튼 속성을 버리는 것(C-58)
import type { FormEvent } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '@/components/button/Button';
import { SendFillIcon } from '@/components/icons/SendFillIcon';

describe('Button', () => {
  it('글자 버튼은 글자를 이름으로 갖고, 눌러도 감싼 폼을 제출하지 않는다', async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button variant="solid" size="large" onClick={onClick}>
          탈퇴하기
        </Button>
      </form>,
    );

    await userEvent.click(screen.getByRole('button', { name: '탈퇴하기' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('아이콘 버튼은 aria-label 을 이름으로 갖고, 꺼지면 눌러도 동작하지 않는다', async () => {
    const onClick = vi.fn();
    render(
      <Button
        variant="solid"
        size="xsmall"
        icon={SendFillIcon}
        aria-label="보내기"
        onClick={onClick}
        disabled
      />,
    );

    const button = screen.getByRole('button', { name: '보내기' });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
