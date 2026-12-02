/**
 * ⚠️ 임시 시안 값 — 시안 `Top Navigation` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 시안 Variant=Extended: 큰 제목 상단. 좌우 20(바깥 16 + 안 4) · 위아래 10 · 제목 24px `Foreground/Neutral/Strong`(= black).
 * 시안 제목 글자는 스타일이 묶이지 않은 24px 굵은 글자라 `Title 3/Bold` 로 옮겼다. 쓰인 변형이 Extended 하나라 props 는 없다(C-57).
 */
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

type TopNavigationProps = ComponentProps<'header'>;

export function TopNavigation({
  className,
  children,
  ...props
}: TopNavigationProps) {
  return (
    <header className={cn('px-20 py-10', className)} {...props}>
      <h1 className="typo-title-3-bold text-black">{children}</h1>
    </header>
  );
}
