'use client';

/**
 * 서비스 하단 탭 — 공용 `BottomNav` 에 탭 셋과 지금 경로를 잇는다.
 * 순서 · 이름은 PRD COMMON-06("왼쪽부터 컬렉션 · 챗봇 · 가져오기", 탭 이름 "컬렉션").
 * 켜진 아이콘(칠한 · 굵은 변형)은 시안에 챗봇만 있어 컬렉션 · 가져오기는 같은 규칙으로 고른 것이다.
 */
import { usePathname } from 'next/navigation';

import { BottomNav } from '@/components/bottom-nav/BottomNav';
import { BottomNavItem } from '@/components/bottom-nav/BottomNavItem';
import { BubbleFillIcon } from '@/components/icons/BubbleFillIcon';
import { BubbleIcon } from '@/components/icons/BubbleIcon';
import { BulbFillIcon } from '@/components/icons/BulbFillIcon';
import { BulbIcon } from '@/components/icons/BulbIcon';
import { PlusIcon } from '@/components/icons/PlusIcon';
import { PlusThickIcon } from '@/components/icons/PlusThickIcon';
import { isRouteActive, ROUTES } from '@/lib/routes';

const TABS = [
  {
    href: ROUTES.collection,
    label: '컬렉션',
    icon: BulbIcon,
    selectedIcon: BulbFillIcon,
  },
  {
    href: ROUTES.chat,
    label: '챗봇',
    icon: BubbleIcon,
    selectedIcon: BubbleFillIcon,
  },
  {
    href: ROUTES.import,
    label: '가져오기',
    icon: PlusIcon,
    selectedIcon: PlusThickIcon,
  },
] as const;

export function MainTabBar() {
  const pathname = usePathname();
  // 아래 화면(/collection/…)에 있어도 그 탭을 켠다. 어느 탭도 아니면 빈 값 — 켜진 탭 없음
  const activeTab = TABS.find((tab) => isRouteActive(pathname, tab.href));
  const value = activeTab === undefined ? '' : activeTab.href;

  return (
    <BottomNav aria-label="하단 탭" value={value} className="sticky bottom-0">
      {TABS.map((tab) => (
        <BottomNavItem
          key={tab.href}
          href={tab.href}
          icon={tab.icon}
          selectedIcon={tab.selectedIcon}
        >
          {tab.label}
        </BottomNavItem>
      ))}
    </BottomNav>
  );
}
