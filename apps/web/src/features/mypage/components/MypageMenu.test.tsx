// 잡으려는 실패: 마이페이지 메뉴가 엉뚱한 화면으로 가거나 시안 순서가 바뀌는 것, 로그아웃 확인 창이 안 열리는 것,
// [로그아웃]이 로그아웃을 부르지 않거나 실패를 화면에 알리지 않는 것
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MypageMenu } from '@/features/mypage/components/MypageMenu';
import { ApiError } from '@/lib/api/api-error';

const logout = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api/session', () => ({ logout }));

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
  logout.mockReset();
});

describe('MypageMenu', () => {
  it('시안 순서대로 각 화면에 연결한다', () => {
    render(<MypageMenu />);

    const links = screen.getAllByRole('link');
    expect(
      links.map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['계정 정보', '/mypage/account'],
      ['개인정보 및 데이터 관리', '/mypage/privacy'],
      ['서비스 이용약관', '/terms'],
      ['개인정보 처리방침', '/privacy-policy'],
      ['회원탈퇴', '/mypage/withdraw'],
    ]);
    // 고객센터 · 문의는 주소가 정해지기 전까지 링크 없는 줄로 둔다(PRD 논의)
    expect(
      screen.getByRole('button', { name: '고객센터 · 문의' }),
    ).toBeInTheDocument();
  });

  it('로그아웃을 누르면 확인 창이 열리고, 취소하면 닫힌다', async () => {
    const user = userEvent.setup();
    render(<MypageMenu />);

    await user.click(screen.getByRole('button', { name: '로그아웃' }));
    expect(
      screen.getByRole('dialog', { name: '로그아웃할까요?' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '취소' }));
    expect(
      screen.queryByRole('dialog', { name: '로그아웃할까요?' }),
    ).not.toBeInTheDocument();
    expect(logout).not.toHaveBeenCalled();
  });

  it('창의 로그아웃을 누르면 로그아웃하고, 실패하면 창 안에 알린다', async () => {
    logout.mockRejectedValueOnce(
      ApiError.fromNetwork(new TypeError('fetch failed'), '/auth/logout'),
    );
    const user = userEvent.setup();
    render(<MypageMenu />);

    await user.click(screen.getByRole('button', { name: '로그아웃' }));
    const dialog = screen.getByRole('dialog', { name: '로그아웃할까요?' });
    await user.click(within(dialog).getByRole('button', { name: '로그아웃' }));

    expect(logout).toHaveBeenCalledTimes(1);
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      '서버에 연결하지 못했어요. 연결 상태를 확인해 주세요.',
    );
  });
});
