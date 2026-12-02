import { useState } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';

import { Tab } from '@/components/tabs/Tab';
import { Tabs } from '@/components/tabs/Tabs';

function TabsExample() {
  const [value, setValue] = useState('all');

  return (
    <Tabs aria-label="가져오기 목록" value={value} onValueChange={setValue}>
      <Tab value="all">전체</Tab>
      <Tab value="unsorted">미분류</Tab>
    </Tabs>
  );
}

const meta = {
  title: '컴포넌트/Tabs',
  component: TabsExample,
} satisfies Meta<typeof TabsExample>;

export default meta;

/** 시안 Tab Small — 가져오기 목록(전체 · 미분류). 실제 브라우저에서 클릭 · 좌우 화살표로 고르는지 본다 */
export const Default: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole('tab', { name: '전체' });
    const unsorted = canvas.getByRole('tab', { name: '미분류' });

    await userEvent.click(unsorted);
    await expect(unsorted).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowRight}');
    await expect(all).toHaveFocus();
    await expect(all).toHaveAttribute('aria-selected', 'true');
  },
};
