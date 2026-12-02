'use client';

/**
 * ⚠️ 임시 시안 값 — 시안 `Modal/Bottom Sheet`(회원 탈퇴 확인 2238:4145 · 링크 입력 2258:9835)가 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 화면 아래에 붙는 판 · 휴대폰보다 넓은 화면(sm 이상)에서는 시안 화면 폭 393 을 넘지 않고 가운데:바탕 `Surface/Elevated/Primary`(= white) · 그림자 `Shadow/Spread/Medium` · 뒤 딤 `Effect/Dimmer/Primary`(= gray-900 52%).
 * 맨 위 손잡이(`Modal/Resource/Handle`): 높이 12 칸 아래쪽에 40×5 막대 · `Surface/Neutral/Strong`(= gray-500 16%) · 둥글게.
 * 시안 위 모서리는 변수 이름(`Radius`)만 있고 값이 없어 아직 넣지 않았다. 내용(제목 · 설명 · `ActionArea`)은 children 으로 넣는다.
 * 열림은 부모가 `open` · `onOpenChange` 로 쥔다(C-22).
 */
import type { ReactNode } from 'react';

import { useModalDialog } from '@/components/dialog/useModalDialog';
import { cn } from '@/lib/cn';

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 화면 낭독기가 읽을 시트 이름 — 보이는 제목이 있으면 그 글자 */
  'aria-label': string;
  children: ReactNode;
  /** 밖에서 자리를 잡을 때만 (C-60) */
  className?: string;
}

export function BottomSheet({
  open,
  onOpenChange,
  'aria-label': ariaLabel,
  children,
  className,
}: BottomSheetProps) {
  const { ref, handleCancel, handleClose } = useModalDialog(open, onOpenChange);

  return (
    <dialog
      ref={ref}
      aria-label={ariaLabel}
      onCancel={handleCancel}
      onClose={handleClose}
      className={cn(
        // 휴대폰(sm 아래)은 폭 전체, 그보다 넓은 화면에서만 시안 화면 폭으로 묶는다
        // ⚠️ C-56 예외: 최대 폭 393(시안 화면 폭) 은 크기 토큰에 없어 시안 값 그대로 쓴다
        'mx-auto mt-auto mb-0 w-full max-w-none bg-white shadow-spread-medium backdrop:bg-gray-900/52 sm:max-w-[393px]',
        className,
      )}
    >
      <div className="flex h-12 items-end justify-center">
        {/* ⚠️ C-56 예외: 손잡이 높이 5 는 크기 토큰에 없어 시안 값 그대로 쓴다 */}
        <span className="h-[5px] w-dimension-40 rounded-full bg-gray-500/16" />
      </div>
      {children}
    </dialog>
  );
}
