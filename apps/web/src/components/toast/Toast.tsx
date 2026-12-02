/**
 * ⚠️ 임시 시안 값 — 시안 `Toast/Toast` 가 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 안쪽 16 · 모서리 12 · 아이콘과 글자 사이 8 · 글자 `Body 2/Normal - Bold` `Static/White` 88%.
 * 바탕은 `Surface/Neutral/Inverse`(= gray-850) 52% — 시안은 여기에 흐림(`iOS/Materials/Chrome`)과 파랑 5% 를 겹치는데, 흐림 값 · 파랑 토큰이 없어 옮기지 않았다.
 * - Positive: `circleCheckFill` · `Foreground/Positive/Primary`
 * - Cautionary: `triangleExclamationFill` · `Foreground/Cautionary/Primary`
 * 아이콘 색은 시안 사진(2243:5182 · 2242:38782)에서 확인했다. 띄우고 닫는 시간은 시안에 없어 이 컴포넌트는 모양만 그린다.
 */
import type { ComponentProps, ComponentType } from 'react';

import { CircleCheckFillIcon } from '@/components/icons/CircleCheckFillIcon';
import type { IconProps } from '@/components/icons/SvgIcon';
import { TriangleExclamationFillIcon } from '@/components/icons/TriangleExclamationFillIcon';
import { cn } from '@/lib/cn';

type ToastVariant = 'positive' | 'cautionary';

interface ToastProps extends ComponentProps<'div'> {
  variant: ToastVariant;
}

const VARIANT_ICON: Record<
  ToastVariant,
  { icon: ComponentType<IconProps>; className: string }
> = {
  positive: {
    icon: CircleCheckFillIcon,
    className: 'text-foreground-positive-primary',
  },
  cautionary: {
    icon: TriangleExclamationFillIcon,
    className: 'text-foreground-cautionary-primary',
  },
};

export function Toast({ variant, className, children, ...props }: ToastProps) {
  const { icon: Icon, className: iconClassName } = VARIANT_ICON[variant];

  return (
    <div
      role="status"
      className={cn(
        'flex items-center gap-8 rounded-12 bg-gray-850/52 p-16',
        className,
      )}
      {...props}
    >
      {/* 시안은 아이콘 뒤에 흰 칸을 깔아 느낌표 · 체크 자리를 희게 채운다 */}
      <span className="relative flex shrink-0 items-center justify-center">
        <span className="absolute size-dimension-12 bg-white" />
        {/* ⚠️ C-56 예외: 아이콘 22 는 크기 토큰에 없어 시안 값 그대로 쓴다 */}
        <Icon className={cn('relative size-[22px]', iconClassName)} />
      </span>
      <p className="min-w-0 flex-1 typo-body-2-normal-bold text-white/88">
        {children}
      </p>
    </div>
  );
}
