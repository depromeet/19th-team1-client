import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';

import { PageHeader } from '@/components/page-header/PageHeader';

const meta = {
  title: '컴포넌트/PageHeader',
  component: PageHeader,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PageHeader>;

export default meta;

/** 시안 Settings/GNB — 뒤로 가기 + 가운데 제목 */
export const Default: StoryObj<typeof meta> = {
  args: { children: '마이페이지', onBack: fn() },
};
