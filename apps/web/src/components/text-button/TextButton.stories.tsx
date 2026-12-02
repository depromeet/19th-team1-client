import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { TextButton } from '@/components/text-button/TextButton';

const meta = {
  title: '컴포넌트/TextButton',
  component: TextButton,
} satisfies Meta<typeof TextButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 시안 Color=Primary — 대화창의 동작 버튼 */
export const Primary: Story = {
  args: { color: 'primary', children: '삭제' },
};

/** 시안 Color=Assistive — 대화창의 "취소" */
export const Assistive: Story = {
  args: { color: 'assistive', children: '취소' },
};

/** 시안 대화창 Action Variant=Negative(동의 철회 확인) */
export const Negative: Story = {
  args: { color: 'negative', children: '취소' },
};
