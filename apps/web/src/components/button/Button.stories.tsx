import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Button } from '@/components/button/Button';
import { PlusIcon } from '@/components/icons/PlusIcon';
import { SendFillIcon } from '@/components/icons/SendFillIcon';

const meta = {
  title: '컴포넌트/Button',
  component: Button,
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 시안 Variant=Solid · Size=Large — 화면 아래 주 버튼 */
export const SolidLarge: Story = {
  args: { variant: 'solid', size: 'large', children: '저장하기' },
};

/** 시안 Variant=Outlined · Size=Large — 보조 버튼 */
export const OutlinedLarge: Story = {
  args: { variant: 'outlined', size: 'large', children: '취소' },
};

export const SolidMedium: Story = {
  args: { variant: 'solid', size: 'medium', children: '원문 보기' },
};

export const SolidSmall: Story = {
  args: { variant: 'solid', size: 'small', children: '저장하기' },
};

export const OutlinedSmall: Story = {
  args: { variant: 'outlined', size: 'small', children: '원문 보기' },
};

/** 시안 Disable=True — Solid 만 시안 값이 있다(Outlined 꺼짐 모양은 시안에 없음) */
export const SolidDisabled: Story = {
  args: {
    variant: 'solid',
    size: 'large',
    children: '저장하기',
    disabled: true,
  },
};

/** 시안 Icon Only=True · Size=Xsmall — 입력 칸 안 보내기 */
export const IconXsmall: Story = {
  args: {
    variant: 'solid',
    size: 'xsmall',
    icon: SendFillIcon,
    'aria-label': '보내기',
  },
};

export const IconXsmallDisabled: Story = {
  args: { ...IconXsmall.args, disabled: true },
};

/** 시안 Icon Only=True · Size=Medium */
export const IconMediumOutlined: Story = {
  args: {
    variant: 'outlined',
    size: 'medium',
    icon: PlusIcon,
    'aria-label': '링크 담기',
  },
};

export const IconMediumSolid: Story = {
  args: { ...IconMediumOutlined.args, variant: 'solid' },
};
