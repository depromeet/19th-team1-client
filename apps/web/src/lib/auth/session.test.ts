// 잡으려는 실패: 로그아웃 뒤 토큰이 남음, 로그아웃이 실패했는데 "로그아웃했어요." 화면으로 감
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getAccessToken, setAccessToken } from '@/lib/auth/access-token';
import { logout } from '@/lib/auth/session';

const fetchMock = vi.fn<typeof fetch>();
const assignMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('location', { ...window.location, assign: assignMock });
  setAccessToken('token');
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  assignMock.mockReset();
  window.localStorage.clear();
});

describe('logout', () => {
  it('성공하면 토큰을 지우고 로그아웃 안내가 붙은 로그인 화면으로 간다', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    await logout();

    expect(fetchMock.mock.calls[0]?.[0]).toBe('/auth/logout');
    expect(getAccessToken()).toBeNull();
    expect(assignMock).toHaveBeenCalledWith('/login?notice=logged-out');
  });

  it('실패하면 토큰은 지우되 이동하지 않고 실패를 던진다', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ code: 'X', message: '실패' }), {
        status: 502,
      }),
    );

    await expect(logout()).rejects.toMatchObject({ status: 502 });
    expect(getAccessToken()).toBeNull();
    expect(assignMock).not.toHaveBeenCalled();
  });
});
