// 잡으려는 실패: 로그인 뒤 다른 사이트로 보내는 열린 리다이렉트, 로그인 화면 · 인증 경로로 돌아와 맴돌기
import { describe, expect, it } from 'vitest';

import {
  toKakaoLoginPath,
  toLoginPath,
  toSafeNextPath,
} from '@/lib/auth/utils';

describe('toSafeNextPath', () => {
  it('사이트 안의 경로는 쿼리까지 그대로 둔다', () => {
    expect(toSafeNextPath('/items/1?tab=memo')).toBe('/items/1?tab=memo');
  });

  it.each([
    ['없음', null],
    ['다른 사이트 주소', 'https://evil.com'],
    ['프로토콜 생략 주소', '//evil.com'],
    ['역슬래시 주소', '/\\evil.com'],
    ['URL 이 지우는 탭을 끼운 주소', '/\t/evil.com'],
    ['URL 이 지우는 줄바꿈을 끼운 주소', '/\n/evil.com'],
    ['로그인 화면', '/login?next=/a'],
    ['인증 라우트', '/auth/kakao/callback'],
  ])('%s 이면 첫 화면으로 바꾼다', (_, value) => {
    expect(toSafeNextPath(value)).toBe('/');
  });

  it('이름이 login 으로 시작할 뿐인 다른 경로는 막지 않는다', () => {
    expect(toSafeNextPath('/login-help')).toBe('/login-help');
  });
});

describe('로그인 주소', () => {
  it('돌아갈 곳을 next 로 싣는다', () => {
    expect(toLoginPath('/items?tab=1')).toBe('/login?next=%2Fitems%3Ftab%3D1');
    expect(toKakaoLoginPath('/items')).toBe('/auth/kakao/login?next=%2Fitems');
  });

  it('돌아갈 곳이 첫 화면이거나 안전하지 않으면 next 를 붙이지 않는다', () => {
    expect(toLoginPath('/')).toBe('/login');
    expect(toKakaoLoginPath('https://evil.com')).toBe('/auth/kakao/login');
  });
});
