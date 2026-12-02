// 잡으려는 실패: 메뉴 칸이 폼 안에서 제출 버튼으로 동작하거나, 꺼진 칸(답변 만드는 중)이 눌리는 것
import type { FormEvent } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { MenuItem } from '@/components/menu/MenuItem';

describe('MenuItem', () => {
  it('눌러도 감싼 폼을 제출하지 않고, 꺼지면 누름을 받지 않는다', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    const onClick = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <MenuItem>새 대화 시작하기</MenuItem>
        <MenuItem disabled onClick={onClick}>
          꺼진 칸
        </MenuItem>
      </form>,
    );

    await userEvent.click(
      screen.getByRole('button', { name: '새 대화 시작하기' }),
    );
    await userEvent.click(screen.getByRole('button', { name: '꺼진 칸' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });
});
