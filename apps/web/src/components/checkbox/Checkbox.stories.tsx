import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Checkbox } from '@/components/checkbox/Checkbox';

const meta = {
  title: '컴포넌트/Checkbox',
  component: Checkbox,
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 시안 State=Unchecked */
export const Unchecked: Story = {
  args: { children: '생각보다 자주 쓰지 않게 돼요' },
};

/** 시안 State=Checked */
export const Checked: Story = {
  args: { children: '생각보다 자주 쓰지 않게 돼요', defaultChecked: true },
};
