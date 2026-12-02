// 세션이 오가는 경로 — 인증 라우트(BFF)와, 세션이 끝나면 API 클라이언트가 보내는 로그인 화면 주소.
// API 클라이언트(401 → 재발급 → 로그인 화면)가 써야 해서 기반 코드인 lib/api 에 둔다.
// 화면 경로(HOME_PATH · LOGIN_PATH)는 화면 경로 상수 파일이 생기면 그쪽으로 합친다(C-11).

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

/** 경로만 풀어 보려고 붙이는 가짜 출처 — 풀린 주소의 출처가 이것과 다르면 밖으로 나가는 주소다 */
const SAME_ORIGIN_PROBE = 'http://same-origin.invalid';

/**
 * 로그인 뒤 돌아갈 곳(`?next=`)을 우리 사이트 안의 경로로만 받는다.
 * 밖으로 보내는 주소(`https://…` · `//evil.com` · `/\evil.com`)와, 로그인 · 인증 경로(다시 돌아오면 맴돈다)는 첫 화면으로 바꾼다.
 * 문자열 모양만 보면 `/<탭>/evil.com` 처럼 URL 파서가 지우는 글자로 빠져나가므로, 실제로 풀어 본 주소로 판정한다.
 * 풀어 본 경로가 `//` 로 시작하면(`/.//evil.com` → `//evil.com`) 다시 쓸 때 다른 사이트가 되므로 막는다.
 */
export function toSafeNextPath(value: string | null | undefined): string {
  if (value === null || value === undefined || !value.startsWith('/'))
    return HOME_PATH;
  const resolved = new URL(value, SAME_ORIGIN_PROBE);
  if (resolved.origin !== SAME_ORIGIN_PROBE) return HOME_PATH;
  const path = `${resolved.pathname}${resolved.search}${resolved.hash}`;
  if (path.startsWith('//')) return HOME_PATH;
  if (isUnder(path, LOGIN_PATH) || isUnder(path, AUTH_BASE_PATH))
    return HOME_PATH;
  return path;
}

function isUnder(path: string, base: string) {
  return (
    path === base ||
    ['/', '?', '#'].some((next) => path.startsWith(`${base}${next}`))
  );
}

/** `path` 뒤에 `?next=` 를 붙인다. 돌아갈 곳이 첫 화면이거나 안전하지 않으면 붙이지 않는다 */
export function withNextPath(path: string, next: string) {
  const safeNext = toSafeNextPath(next);
  if (safeNext === HOME_PATH) return path;
  return `${path}?${new URLSearchParams({ next: safeNext }).toString()}`;
}

/** 로그인 화면 주소 — 로그인 뒤 `next` 로 돌아온다 */
export function toLoginPath(next: string): string {
  return withNextPath(LOGIN_PATH, next);
}

/** 로그아웃 뒤 가는 로그인 화면 — "로그아웃했어요." 를 띄운다 */
export function toLoggedOutLoginPath(): string {
  return `${LOGIN_PATH}?${new URLSearchParams({ notice: LOGIN_NOTICES.loggedOut }).toString()}`;
}
