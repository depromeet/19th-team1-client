import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Toast } from '@/components/toast/Toast';

const meta = {
  title: '컴포넌트/Toast',
  component: Toast,
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 시안 Variant=Positive — 띄우고 닫는 시간은 시안에 없어 모양만 */
export const Positive: Story = {
  args: { variant: 'positive', children: '로그아웃했어요.' },
};

/** 시안 Variant=Cautionary */
export const Cautionary: Story = {
  args: { variant: 'cautionary', children: '오늘의 정리 한도를 초과했어요' },
};
