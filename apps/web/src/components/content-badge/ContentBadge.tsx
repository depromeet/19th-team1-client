/**
 * ⚠️ 임시 시안 값 — 시안 `Content Badge/Content Badge` 가 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 쓰인 크기만 옮겼다(시안 Size):
 * - XSmall: 높이 20 · 좌우 6 · 모서리 8 · `Caption 2`(Accent 만 Bold) — 목록 "메모" · "카테고리" · "미확인"
 * - Small: 높이 24 · 좌우 6 · 모서리 8 · `Caption 1/Medium` — 메모 입력 칸 글자 수 "0/200"
 * - Medium: 높이 28 · 좌우 8 · 모서리 10 · `Label 2/Medium` — 데이터 관리 "동의함" · "철회함", 질문 500자 안내
 * 색 조합:
 * - Solid · Accent: 바탕 `Accent/Surface` · 글자 `Accent/Foreground`
 * - Solid · Neutral: 바탕 `Surface/Neutral/Secondary`(= gray-500 8%) · 글자 `Foreground/Neutral/Tertiary`(= gray-700 61%)
 * - Outlined · Neutral("미확인"): 시안이 Neutral 위에 빨강(`line/negative/primary` · `foreground/negative/primary`)을 덮어 썼다 — 그대로 옮긴다
 * 글자 앞 아이콘(시안 Leading Icon, 14)은 `leading` 슬롯으로 받는다(C-59).
 * Medium 모서리는 시안 3곳 중 2곳이 10, 1곳(질문 500자 안내)이 8 — 많은 쪽을 따랐다.
 */
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

type ContentBadgeSize = 'xsmall' | 'small' | 'medium';
type SolidColor = 'accent' | 'neutral';
type OutlinedColor = 'neutral';

type ContentBadgeProps = Omit<ComponentProps<'span'>, 'color'> & {
  size: ContentBadgeSize;
  /** 글자 앞 아이콘 — 시안 크기 14 */
  leading?: ReactNode;
} & (
    | { variant: 'solid'; color: SolidColor }
    | { variant: 'outlined'; color: OutlinedColor }
  );

// ⚠️ C-56 예외: Medium 모서리 10 은 반경 토큰에 없어 시안 값 그대로 쓴다
const SIZE_CLASS: Record<ContentBadgeSize, string> = {
  xsmall: 'h-dimension-20 rounded-8 px-6 typo-caption-2-medium',
  small: 'h-dimension-24 rounded-8 px-6 typo-caption-1-medium',
  medium: 'h-dimension-28 rounded-[10px] px-8 typo-label-2-medium',
};

// ⚠️ C-56 예외: `Accent/Surface`(#00bdde 8%) · `Accent/Foreground`(#0098b2) 는 토큰 파일에 없어 시안 값 그대로 쓴다
const SOLID_CLASS: Record<SolidColor, string> = {
  accent: 'bg-[#00bdde14] text-[#0098b2]',
  neutral: 'bg-gray-500/8 text-gray-700/61',
};

const OUTLINED_CLASS: Record<OutlinedColor, string> = {
  neutral:
    'border border-line-negative-primary text-foreground-negative-primary',
};

export function ContentBadge(props: ContentBadgeProps) {
  const isSolid = props.variant === 'solid';
  const toneClass = isSolid
    ? SOLID_CLASS[props.color]
    : OUTLINED_CLASS[props.color];
  // 시안 XSmall · Accent("메모")만 굵다
  const isBold = isSolid && props.color === 'accent' && props.size === 'xsmall';
  const {
    variant: _variant,
    color: _color,
    size,
    leading,
    className,
    children,
    ...rest
  } = props;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-4',
        SIZE_CLASS[size],
        isBold && 'typo-caption-2-bold',
        toneClass,
        className,
      )}
      {...rest}
    >
      {leading}
      {children}
    </span>
  );
}
