import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { BottomNav } from '@/components/bottom-nav/BottomNav';
import { BottomNavItem } from '@/components/bottom-nav/BottomNavItem';
import { BubbleFillIcon } from '@/components/icons/BubbleFillIcon';
import { BubbleIcon } from '@/components/icons/BubbleIcon';

const meta = {
  title: '컴포넌트/BottomNav',
  component: BottomNav,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof BottomNav>;

export default meta;

/**
 * 시안 Chat/Bottom Navigation(12/2 17:38) — 세 칸 이름 · 순서 · 아이콘은 시안끼리도 다르고 PRD COMMON-06 이 `논의` 라 바뀔 수 있다.
 * 최신 시안은 세 칸 모두 bubble 아이콘이라 그대로 옮겼다.
 */
export const ChatSelected: StoryObj<typeof meta> = {
  args: {
    'aria-label': '하단 탭',
    value: '/chat',
    children: (
      <>
        <BottomNavItem
          href="/collection"
          icon={BubbleIcon}
          selectedIcon={BubbleFillIcon}
        >
          컬렉션
        </BottomNavItem>
        <BottomNavItem
          href="/chat"
          icon={BubbleIcon}
          selectedIcon={BubbleFillIcon}
        >
          챗봇
        </BottomNavItem>
        <BottomNavItem
          href="/import"
          icon={BubbleIcon}
          selectedIcon={BubbleFillIcon}
        >
          가져오기
        </BottomNavItem>
      </>
    ),
  },
};
