// 잡으려는 실패: 사유를 고르지 않았는데 [탈퇴하기]가 눌리는 것, 사유를 다 풀었는데 켜진 채 남는 것, 확인 시트가 안 열리는 것,
// 완료 [처음으로]가 로그인 화면으로 가지 않는 것
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { WithdrawForm } from '@/features/mypage/components/WithdrawForm';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

// jsdom 은 dialog 의 showModal · close 가 없다 — open 속성만 바꾸는 흉내로 채운다(공용 Dialog 테스트와 같음)
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (
    this: HTMLDialogElement,
  ) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
  });
  push.mockClear();
});

describe('WithdrawForm', () => {
  it('사유를 하나라도 고르면 탈퇴하기가 켜지고, 다 풀면 다시 꺼진다', async () => {
    const user = userEvent.setup();
    render(<WithdrawForm />);
    const submit = screen.getByRole('button', { name: '탈퇴하기' });

    expect(submit).toBeDisabled();

    const reason = screen.getByRole('checkbox', {
      name: '찾은 답변이 정확하지 않아요',
    });
    await user.click(reason);
    expect(submit).toBeEnabled();

    await user.click(reason);
    expect(submit).toBeDisabled();
  });

  it('탈퇴하기를 누르면 확인 시트가 열리고, 취소하면 닫힌다', async () => {
    const user = userEvent.setup();
    render(<WithdrawForm />);

    await user.click(
      screen.getByRole('checkbox', { name: '다른 서비스를 쓰고 있어요' }),
    );
    await user.click(screen.getByRole('button', { name: '탈퇴하기' }));
    expect(
      screen.getByRole('dialog', { name: '탈퇴할까요?' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '취소' }));
    expect(
      screen.queryByRole('dialog', { name: '탈퇴할까요?' }),
    ).not.toBeInTheDocument();
  });

  it('확인 시트에서 탈퇴하기를 누르면 완료 화면으로 넘어간다', async () => {
    const user = userEvent.setup();
    render(<WithdrawForm />);

    await user.click(
      screen.getByRole('checkbox', { name: '다른 서비스를 쓰고 있어요' }),
    );
    await user.click(screen.getByRole('button', { name: '탈퇴하기' }));
    const sheet = screen.getByRole('dialog', { name: '탈퇴할까요?' });
    await user.click(within(sheet).getByRole('button', { name: '탈퇴하기' }));

    expect(
      screen.getByRole('heading', { name: '회원 탈퇴가 완료됐어요!' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '처음으로' }));
    expect(push).toHaveBeenCalledWith('/login');
  });
});
