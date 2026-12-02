// 잡으려는 실패: 글자 버튼이 폼 안에서 제출 버튼으로 동작하는 것
import type { FormEvent } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TextButton } from '@/components/text-button/TextButton';

describe('TextButton', () => {
  it('눌러도 감싼 폼을 제출하지 않는다', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <TextButton color="primary">새 대화 시작하기</TextButton>
      </form>,
    );

    await userEvent.click(
      screen.getByRole('button', { name: '새 대화 시작하기' }),
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
