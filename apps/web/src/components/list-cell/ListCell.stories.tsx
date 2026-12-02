import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { ListCell } from '@/components/list-cell/ListCell';

const meta = {
  title: '컴포넌트/ListCell',
  component: ListCell,
} satisfies Meta<typeof ListCell>;

export default meta;

/** 시안 Vertical Padding=Medium · Variant=Inset — 마이페이지 목록 줄 */
export const Default: StoryObj<typeof meta> = {
  args: { href: '#', children: '개인정보 처리방침' },
};
