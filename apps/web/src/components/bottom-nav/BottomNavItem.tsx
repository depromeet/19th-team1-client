'use client';

/**
 * ⚠️ 임시 시안 값 — 시안 `Chat/Bottom Nav Item` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 세로 · 아이콘 24 + 이름 `Caption 1/Medium` · 사이 2.
 * Selected=True `Foreground/Neutral/Primary`(= gray-900) · Selected=False `Foreground/Neutral/Quaternary`(= gray-700 28%).
 * 켜졌는지는 감싼 `BottomNav` 의 `value` 와 자기 `href` 를 견줘 정한다(C-61).
 */
import Link from 'next/link';
import type { ComponentProps, ComponentType } from 'react';

import { useBottomNavValue } from '@/components/bottom-nav/BottomNav';
import type { IconProps } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/cn';

interface BottomNavItemProps extends Omit<ComponentProps<typeof Link>, 'href'> {
  href: string;
  icon: ComponentType<IconProps>;
  /** 켜졌을 때 아이콘 — 시안은 칠한(`*Fill`) · 굵은(`*Thick`) 변형 */
  selectedIcon: ComponentType<IconProps>;
}

export function BottomNavItem({
  href,
  icon,
  selectedIcon,
  className,
  children,
  ...props
}: BottomNavItemProps) {
  const isSelected = useBottomNavValue() === href;
  const Icon = isSelected ? selectedIcon : icon;

  return (
    <li className="flex flex-1">
      <Link
        href={href}
        aria-current={isSelected ? 'page' : undefined}
        className={cn(
          'flex flex-1 flex-col items-center justify-center gap-2 typo-caption-1-medium',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gray-900',
          // 꺼진 탭은 시안 그대로 — 흰 바탕 대비 3:1 아래라 C-43 예외로 PR 에 적는다
          isSelected ? 'text-gray-900' : 'text-gray-700/28',
          className,
        )}
        {...props}
      >
        <Icon className="size-dimension-24" />
        {children}
      </Link>
    </li>
  );
}
