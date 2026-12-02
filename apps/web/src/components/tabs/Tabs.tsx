'use client';

/**
 * ⚠️ 임시 시안 값 — 시안 `Tab/Tab` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 시안 Resize=Hug · Size=Small · Horizontal Padding=False: 탭 사이 24 · 아래 선 `Line/Neutral/Tertiary`(= gray-500 8%).
 * 탭 칸은 `Tab` 을 children 으로 넣는다. 고른 탭은 부모가 `value` · `onValueChange` 로 쥔다(C-61 · C-62).
 */
import { type ComponentProps, createContext, use } from 'react';

import { cn } from '@/lib/cn';

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

/** 감싼 `Tabs` 의 값 — 밖에서 쓰면 null */
export function useTabsContext() {
  return use(TabsContext);
}

interface TabsProps extends Omit<ComponentProps<'div'>, 'aria-label'> {
  /** 탭 묶음을 화면 낭독기가 읽을 이름 */
  'aria-label': string;
  /** 고른 탭의 `value` — 늘 칸 중 하나와 같아야 한다. 맞는 칸이 없으면 모든 칸이 `tabIndex=-1` 이라 키보드로 들어올 수 없다 */
  value: string;
  onValueChange: (value: string) => void;
}

export function Tabs({ value, onValueChange, className, ...props }: TabsProps) {
  return (
    <TabsContext value={{ value, onValueChange }}>
      <div
        role="tablist"
        className={cn('flex gap-24 border-b border-gray-500/8', className)}
        {...props}
      />
    </TabsContext>
  );
}
