// 잡으려는 실패: 부모 value 와 다른 탭이 골라진 것으로 읽히거나, 누르거나 화살표를 눌러도 onValueChange 가 불리지 않는 것
import { useState } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Tab } from '@/components/tabs/Tab';
import { Tabs } from '@/components/tabs/Tabs';

function ImportTabs() {
  const [value, setValue] = useState('all');
  return (
    <Tabs aria-label="가져오기 목록" value={value} onValueChange={setValue}>
      <Tab value="all">전체</Tab>
      <Tab value="uncategorized">미분류</Tab>
    </Tabs>
  );
}

describe('Tabs · Tab', () => {
  it('부모 value 와 같은 탭만 골라진 것으로 읽히고, 누르면 그 탭으로 바뀐다', async () => {
    render(<ImportTabs />);

    const all = screen.getByRole('tab', { name: '전체' });
    const uncategorized = screen.getByRole('tab', { name: '미분류' });
    expect(all).toHaveAttribute('aria-selected', 'true');
    expect(uncategorized).toHaveAttribute('aria-selected', 'false');

    await userEvent.click(uncategorized);
    expect(uncategorized).toHaveAttribute('aria-selected', 'true');
    expect(all).toHaveAttribute('aria-selected', 'false');
  });

  it('오른쪽 · 왼쪽 화살표로 옆 탭을 고르고 포커스를 옮긴다', async () => {
    render(<ImportTabs />);

    await userEvent.click(screen.getByRole('tab', { name: '전체' }));
    await userEvent.keyboard('{ArrowRight}');
    const uncategorized = screen.getByRole('tab', { name: '미분류' });
    expect(uncategorized).toHaveFocus();
    expect(uncategorized).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: '전체' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
});
