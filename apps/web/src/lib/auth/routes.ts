/** 첫 화면 — 로그인 뒤 돌아갈 곳이 없거나 안전하지 않을 때 간다 */
export const HOME_PATH = '/';

/** 로그인 화면 */
export const LOGIN_PATH = '/login';

/** 로그인 화면에 띄울 안내 — `?notice=` 값. 로그아웃 뒤 "로그아웃했어요." 토스트(시안 COMMON-01) */
export const LOGIN_NOTICES = { loggedOut: 'logged-out' } as const;

export type LoginNotice = (typeof LOGIN_NOTICES)[keyof typeof LOGIN_NOTICES];

/** 인증 라우트 핸들러가 모인 곳. 리프레시 쿠키의 Path 이기도 하다 */
export const AUTH_BASE_PATH = '/auth';

/**
 * 인증을 맡는 Next 라우트 핸들러(BFF). 리프레시 토큰 쿠키는 `Path=/auth` 라 이 아래로만 실린다.
 * 서버 API(`/api/v1/*`)와 겹치지 않게 `/auth` 에 둔다 — 결정 기록 0011.
 */
export const AUTH_ROUTES = {
  /** GET — 카카오 인가 화면으로 보낸다. `?next=` 는 로그인 뒤 갈 곳 */
  kakaoLogin: '/auth/kakao/login',
  /** GET — 카카오가 돌려보내는 곳. 카카오 콘솔 · 서버에 등록하는 리다이렉트 URI */
  kakaoCallback: '/auth/kakao/callback',
  /** POST — 리프레시 쿠키로 새 액세스 토큰을 받는다 */
  refresh: '/auth/refresh',
  /** POST — 리프레시 쿠키를 지우고 서버에도 로그아웃을 알린다 */
  logout: '/auth/logout',
} as const;
