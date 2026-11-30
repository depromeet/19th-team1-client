/**
 * ⚠️ 예시 — 시안의 버튼이 나오면 지운다(이슈 #8). 서비스 화면에서 가져다 쓰지 않는다.
 * 높이 · 여백 · 색 · 상태 값은 시안이 아니라 지금 토큰에서 임시로 고른 것이다.
 * 보여 주려는 것은 모양이 아니라 구조 — 토큰 클래스만 쓰기, 변형은 Record 로 매핑, 상태(눌림 · 비활성 · 포커스), `cn` 으로 className 받기.
 */
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

type ExampleButtonVariant = 'primary' | 'secondary';
type ExampleButtonSize = 'medium' | 'small';

const VARIANT_CLASS: Record<ExampleButtonVariant, string> = {
  primary: 'bg-gray-900 text-white active:bg-gray-700',
  secondary: 'border border-gray-200 bg-white text-gray-900 active:bg-gray-50',
};

const SIZE_CLASS: Record<ExampleButtonSize, string> = {
  medium: 'h-dimension-48 px-16 typo-body-1-normal-bold',
  small: 'h-dimension-36 px-12 typo-label-1-normal-bold',
};

interface ExampleButtonProps extends ComponentProps<'button'> {
  variant?: ExampleButtonVariant;
  size?: ExampleButtonSize;
}

export function ExampleButton({
  variant = 'primary',
  size = 'medium',
  type = 'button',
  className,
  ...props
}: ExampleButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-12',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900',
        'disabled:border-transparent disabled:bg-surface-disable-primary disabled:text-foreground-disable-primary',
        VARIANT_CLASS[variant],
        SIZE_CLASS[size],
        className,
      )}
      {...props}
    />
  );
}
