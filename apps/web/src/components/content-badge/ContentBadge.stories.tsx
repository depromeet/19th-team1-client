import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { ContentBadge } from '@/components/content-badge/ContentBadge';
import { CircleExclamationIcon } from '@/components/icons/CircleExclamationIcon';

const meta = {
  title: '컴포넌트/ContentBadge',
  component: ContentBadge,
} satisfies Meta<typeof ContentBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 시안 XSmall · Solid · Accent — 목록 "메모" */
export const XsmallAccent: Story = {
  args: { size: 'xsmall', variant: 'solid', color: 'accent', children: '메모' },
};

/** 시안 XSmall · Solid · Neutral — 목록 카테고리 */
export const XsmallNeutral: Story = {
  args: {
    size: 'xsmall',
    variant: 'solid',
    color: 'neutral',
    children: '카테고리',
  },
};

/** 시안 XSmall · Outlined · Neutral — "미확인"(시안이 빨강으로 덮어씀) */
export const XsmallOutlined: Story = {
  args: {
    size: 'xsmall',
    variant: 'outlined',
    color: 'neutral',
    children: '미확인',
  },
};

/** 시안 Small · Solid · Neutral — 메모 입력 칸 글자 수 */
export const SmallNeutral: Story = {
  args: {
    size: 'small',
    variant: 'solid',
    color: 'neutral',
    children: '0/200',
  },
};

/** 시안 Medium · Solid · Accent — 데이터 관리 "동의함" */
export const MediumAccent: Story = {
  args: {
    size: 'medium',
    variant: 'solid',
    color: 'accent',
    children: '동의함',
  },
};

export const MediumNeutral: Story = {
  args: {
    size: 'medium',
    variant: 'solid',
    color: 'neutral',
    children: '철회함',
  },
};

/** 시안 Leading Icon — 질문 500자 안내 */
export const MediumWithLeading: Story = {
  args: {
    size: 'medium',
    variant: 'solid',
    color: 'accent',
    leading: <CircleExclamationIcon className="size-dimension-14" />,
    children: '최대 500자까지 입력할 수 있어요',
  },
};
