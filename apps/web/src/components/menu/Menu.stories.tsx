import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Menu } from '@/components/menu/Menu';
import { MenuItem } from '@/components/menu/MenuItem';

const meta = {
  title: '컴포넌트/Menu',
  component: Menu,
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 시안 채팅 ⋯ 메뉴 — 여닫기와 자리는 쓰는 쪽이 정한다 */
export const Default: Story = {
  args: { children: <MenuItem>새 대화 시작하기</MenuItem> },
};

/** 시안 답변 만드는 중 — 칸이 꺼짐(투명도 43) */
export const ItemDisabled: Story = {
  args: { children: <MenuItem disabled>새 대화 시작하기</MenuItem> },
};
