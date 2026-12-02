import {
  AUTH_BASE_PATH,
  AUTH_ROUTES,
  HOME_PATH,
  LOGIN_NOTICES,
  LOGIN_PATH,
} from '@/lib/auth/routes';

/** 경로만 풀어 보려고 붙이는 가짜 출처 — 풀린 주소의 출처가 이것과 다르면 밖으로 나가는 주소다 */
const SAME_ORIGIN_PROBE = 'http://same-origin.invalid';

/**
 * 로그인 뒤 돌아갈 곳(`?next=`)을 우리 사이트 안의 경로로만 받는다.
 * 밖으로 보내는 주소(`https://…` · `//evil.com` · `/\evil.com`)와, 로그인 · 인증 경로(다시 돌아오면 맴돈다)는 첫 화면으로 바꾼다.
 * 문자열 모양만 보면 `/<탭>/evil.com` 처럼 URL 파서가 지우는 글자로 빠져나가므로, 실제로 풀어 본 주소로 판정한다.
 */
export function toSafeNextPath(value: string | null | undefined): string {
  if (value === null || value === undefined || !value.startsWith('/'))
    return HOME_PATH;
  const resolved = new URL(value, SAME_ORIGIN_PROBE);
  if (resolved.origin !== SAME_ORIGIN_PROBE) return HOME_PATH;
  const path = `${resolved.pathname}${resolved.search}${resolved.hash}`;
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

/** `path` 뒤에 `?next=` 를 붙인다. 돌아갈 곳이 첫 화면이면 붙이지 않는다 */
function withNext(path: string, next: string) {
  const safeNext = toSafeNextPath(next);
  if (safeNext === HOME_PATH) return path;
  return `${path}?${new URLSearchParams({ next: safeNext }).toString()}`;
}

/** 로그인 화면 주소 — 로그인 뒤 `next` 로 돌아온다 */
export function toLoginPath(next: string): string {
  return withNext(LOGIN_PATH, next);
}

/** 로그아웃 뒤 가는 로그인 화면 — "로그아웃했어요." 를 띄운다 */
export function toLoggedOutLoginPath(): string {
  return `${LOGIN_PATH}?${new URLSearchParams({ notice: LOGIN_NOTICES.loggedOut }).toString()}`;
}

/** 카카오 로그인을 시작하는 주소 — 로그인 화면의 버튼이 연다 */
export function toKakaoLoginPath(next: string): string {
  return withNext(AUTH_ROUTES.kakaoLogin, next);
}
