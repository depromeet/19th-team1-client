// 잡으려는 실패: open 을 올려도 바텀 시트가 모달로 열리지 않거나, 화면 낭독기가 읽을 이름이 붙지 않는 것
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BottomSheet } from '@/components/bottom-sheet/BottomSheet';

// jsdom 은 dialog 의 showModal · close 가 없다 — open 속성만 바꾸는 흉내로 채운다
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

describe('BottomSheet', () => {
  it('open 이면 이름 붙은 모달로 열린다', () => {
    render(
      <BottomSheet open onOpenChange={vi.fn()} aria-label="탈퇴할까요?">
        내용
      </BottomSheet>,
    );

    expect(screen.getByRole('dialog', { name: '탈퇴할까요?' })).toHaveAttribute(
      'open',
    );
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
  });
});
