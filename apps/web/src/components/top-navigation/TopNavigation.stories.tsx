import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { TopNavigation } from '@/components/top-navigation/TopNavigation';

const meta = {
  title: '컴포넌트/TopNavigation',
  component: TopNavigation,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof TopNavigation>;

export default meta;

/** 시안 Top Navigation Extended — 큰 제목 상단 */
export const Extended: StoryObj<typeof meta> = {
  args: { children: '가져오기' },
};
