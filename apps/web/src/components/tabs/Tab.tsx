'use client';

/**
 * ⚠️ 임시 시안 값 — 시안 `Tab/Resource/Tab` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 높이 40 · 글자 15px 굵게(시안에 스타일이 안 묶여 사진 기준 `Body 2/Normal - Bold`).
 * Active=True `Foreground/Neutral/Strong`(= black) + 아래 2 막대, Active=False `Foreground/Neutral/Quaternary`(= gray-700 28%).
 * 골랐는지는 감싼 `Tabs` 의 `value` 와 자기 `value` 를 견줘 정한다(C-61). 왼쪽 · 오른쪽 화살표로 옆 탭을 고른다(WAI-ARIA Tabs).
 */
import type { ComponentProps, KeyboardEvent } from 'react';

import { useTabsContext } from '@/components/tabs/Tabs';
import { cn } from '@/lib/cn';

interface TabProps extends Omit<ComponentProps<'button'>, 'value'> {
  value: string;
}

const MOVE_BY_KEY: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
};

function handleArrowKey(event: KeyboardEvent<HTMLButtonElement>) {
  const move = MOVE_BY_KEY[event.key];
  const tablist = event.currentTarget.closest('[role="tablist"]');
  if (move === undefined || !tablist) return;
  const tabs = [
    ...tablist.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]:not(:disabled)',
    ),
  ];
  const next = tabs.at(
    (tabs.indexOf(event.currentTarget) + move) % tabs.length,
  );
  if (!next) return;
  event.preventDefault();
  next.focus();
  next.click();
}

export function Tab({
  value,
  className,
  onClick,
  onKeyDown,
  ...props
}: TabProps) {
  const tabs = useTabsContext();
  const isSelected = tabs !== null && tabs.value === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isSelected}
      tabIndex={isSelected ? 0 : -1}
      className={cn(
        'relative h-dimension-40 shrink-0 typo-body-2-normal-bold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gray-900',
        // 꺼진 탭은 시안 그대로 — 흰 바탕 대비 3:1 아래라 C-43 예외
        isSelected
          ? 'text-black after:absolute after:inset-x-0 after:bottom-0 after:h-2 after:bg-black'
          : 'text-gray-700/28',
        className,
      )}
      onClick={(event) => {
        if (onClick !== undefined) onClick(event);
        if (tabs !== null) tabs.onValueChange(value);
      }}
      onKeyDown={(event) => {
        if (onKeyDown !== undefined) onKeyDown(event);
        handleArrowKey(event);
      }}
      {...props}
    />
  );
}
