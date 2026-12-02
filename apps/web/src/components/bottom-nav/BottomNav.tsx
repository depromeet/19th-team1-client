'use client';

/**
 * ⚠️ 임시 시안 값 — 시안 `Chat/Bottom Navigation` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 높이 80 · 위 8 / 아래 24 · 바탕 `Surface/Neutral/Primary`(= white) · 위쪽 선 gray-500 10%(시안에 변수 없음) · 탭 칸은 균등.
 * 탭 칸은 `BottomNavItem` 을 children 으로 넣는다. 지금 탭은 쓰는 쪽이 `value`(켜진 탭의 href)로 넘긴다 — 이 컴포넌트는 라우터를 모른다(C-61).
 */
import { type ComponentProps, createContext, use } from 'react';

import { cn } from '@/lib/cn';

const BottomNavValueContext = createContext<string | null>(null);

/** 켜진 탭의 href — `BottomNav` 밖에서 쓰면 null */
export function useBottomNavValue() {
  return use(BottomNavValueContext);
}

interface BottomNavProps extends Omit<ComponentProps<'nav'>, 'aria-label'> {
  /** 화면 낭독기가 읽을 내비게이션 이름 */
  'aria-label': string;
  /** 켜진 탭의 href */
  value: string;
}

export function BottomNav({
  value,
  className,
  children,
  ...props
}: BottomNavProps) {
  return (
    <BottomNavValueContext value={value}>
      <nav className={cn('bg-white', className)} {...props}>
        <ul className="flex h-80 border-t border-gray-500/10 pt-8 pb-24">
          {children}
        </ul>
      </nav>
    </BottomNavValueContext>
  );
}
