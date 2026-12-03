// 잡으려는 실패: 카카오 로그인을 마친 뒤 원래 보던 곳으로 못 돌아옴, 다른 사이트 주소를 next 로 실어 보냄
import { describe, expect, it } from 'vitest';

import { toKakaoLoginPath } from '@/features/auth/utils';

describe('toKakaoLoginPath', () => {
  it('돌아갈 곳을 next 로 싣는다', () => {
    expect(toKakaoLoginPath('/items')).toBe('/auth/kakao/login?next=%2Fitems');
  });

  it('돌아갈 곳이 안전하지 않으면 next 를 붙이지 않는다', () => {
    expect(toKakaoLoginPath('https://evil.com')).toBe('/auth/kakao/login');
  });
});
