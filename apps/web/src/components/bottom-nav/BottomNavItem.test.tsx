// 잡으려는 실패: 켜진 탭이 화면 낭독기에 "지금 페이지"로 안 읽히거나, 켜짐 · 꺼짐 아이콘이 뒤바뀌거나, 탭 둘이 같이 켜지는 것
import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { BottomNav } from '@/components/bottom-nav/BottomNav';
import { BottomNavItem } from '@/components/bottom-nav/BottomNavItem';
import { BubbleFillIcon } from '@/components/icons/BubbleFillIcon';
import { BubbleIcon } from '@/components/icons/BubbleIcon';
import { BulbFillIcon } from '@/components/icons/BulbFillIcon';
import { BulbIcon } from '@/components/icons/BulbIcon';

describe('BottomNav · BottomNavItem', () => {
  it('부모 value 와 href 가 같은 탭만 지금 페이지로 읽히고, 탭마다 상태에 맞는 아이콘을 그린다', () => {
    render(
      <BottomNav aria-label="하단 탭" value="/chat">
        <BottomNavItem
          href="/collection"
          icon={BulbIcon}
          selectedIcon={BulbFillIcon}
        >
          컬렉션
        </BottomNavItem>
        <BottomNavItem
          href="/chat"
          icon={BubbleIcon}
          selectedIcon={BubbleFillIcon}
        >
          챗봇
        </BottomNavItem>
      </BottomNav>,
    );

    const nav = screen.getByRole('navigation', { name: '하단 탭' });
    const selected = within(nav).getByRole('link', { name: '챗봇' });
    const unselected = within(nav).getByRole('link', { name: '컬렉션' });

    expect(selected).toHaveAttribute('aria-current', 'page');
    expect(unselected).not.toHaveAttribute('aria-current');
    const selectedIcon = selected.querySelector('svg');
    const unselectedIcon = unselected.querySelector('svg');
    if (selectedIcon === null || unselectedIcon === null)
      throw new Error('탭에 아이콘이 없다');
    expect(selectedIcon.outerHTML).toBe(
      renderToStaticMarkup(<BubbleFillIcon className="size-dimension-24" />),
    );
    expect(unselectedIcon.outerHTML).toBe(
      renderToStaticMarkup(<BulbIcon className="size-dimension-24" />),
    );
  });
});
