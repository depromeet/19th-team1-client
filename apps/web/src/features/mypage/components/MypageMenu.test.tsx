// 잡으려는 실패: 마이페이지 메뉴가 엉뚱한 화면으로 가거나 시안 순서가 바뀌는 것, 로그아웃 확인 창이 안 열리는 것
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MypageMenu } from '@/features/mypage/components/MypageMenu';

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
  });
});
