// 잡으려는 실패: 예시 버튼이 폼을 몰래 제출하거나(type), 비활성인데 눌리거나, 넘긴 className 이 기본 클래스를 덮지 못하는 것
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ExampleButton } from './ExampleButton';

describe('ExampleButton (예시 — 시안이 나오면 지운다)', () => {
  it('기본은 type="button" 이라 폼 안에서 눌러도 제출하지 않는다', async () => {
    const handleSubmit = vi.fn();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <ExampleButton>저장</ExampleButton>
      </form>,
    );

    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('비활성이면 눌러도 onClick 이 불리지 않는다', async () => {
    const handleClick = vi.fn();
    render(
      <ExampleButton disabled onClick={handleClick}>
        저장
      </ExampleButton>,
    );

    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(handleClick).not.toHaveBeenCalled();
  });

  it('넘긴 className 은 같은 속성의 기본 클래스를 덮는다', () => {
    render(<ExampleButton className="px-24">저장</ExampleButton>);

    const button = screen.getByRole('button', { name: '저장' });
    expect(button).toHaveClass('px-24');
    expect(button).not.toHaveClass('px-16');
  });
});
