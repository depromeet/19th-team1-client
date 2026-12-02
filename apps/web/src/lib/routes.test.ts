// 잡으려는 실패: 아래 화면(/chat/…)에서 탭 표시가 꺼지거나, 이름이 겹치는 다른 경로(/chatting)에서 켜지는 것
import { describe, expect, it } from 'vitest';

import { isRouteActive, ROUTES } from '@/lib/routes';

describe('isRouteActive', () => {
  it('경로가 같으면 켠다', () => {
    expect(isRouteActive('/chat', ROUTES.chat)).toBe(true);
  });

  it('그 아래 화면이어도 켠다', () => {
    expect(isRouteActive('/collection/12', ROUTES.collection)).toBe(true);
  });

  it('앞부분만 같은 다른 경로에서는 켜지 않는다', () => {
    expect(isRouteActive('/chatting', ROUTES.chat)).toBe(false);
  });

  it('다른 탭에서는 켜지 않는다', () => {
    expect(isRouteActive('/import', ROUTES.chat)).toBe(false);
  });
});
