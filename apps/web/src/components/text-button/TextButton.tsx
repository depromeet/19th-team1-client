/**
 * ⚠️ 임시 시안 값 — 시안 `Text Button/Text Button` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 시안 Size=Medium(최소 높이 32) · 글자 `Body 2/Normal - Bold`. 쓰인 색은 Primary(`Surface/Brand/Primary`) · Assistive(`Foreground/Neutral/Tertiary` = gray-700 61%)
 * · Negative(`Foreground/Negative/Primary` — 대화창 `Dialog/Resource/Action` Variant=Negative, 동의 철회 확인).
 * 크기가 하나뿐이라 `size` props 는 두 번째 크기가 쓰일 때 더한다(C-57). Disable=True 는 시안에 쓰인 곳이 없다.
 */
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

type TextButtonColor = 'primary' | 'assistive' | 'negative';

interface TextButtonProps extends Omit<ComponentProps<'button'>, 'color'> {
  color: TextButtonColor;
}

// ⚠️ C-56 예외: `Surface/Brand/Primary`(#0066ff) 는 토큰 파일에 없어 시안 값 그대로 쓴다
const COLOR_CLASS: Record<TextButtonColor, string> = {
  primary: 'text-[#0066ff]',
  assistive: 'text-gray-700/61',
  negative: 'text-foreground-negative-primary',
};

export function TextButton({
  color,
  type = 'button',
  className,
  ...props
}: TextButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        // 한 줄 글자라 시안 최소 높이 32 를 높이로 — 최소 높이용 토큰 유틸리티(min-h-dimension-*)는 없다
        'inline-flex h-dimension-32 shrink-0 items-center justify-center gap-4 typo-body-2-normal-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900',
        COLOR_CLASS[color],
        className,
      )}
      {...props}
    />
  );
}
