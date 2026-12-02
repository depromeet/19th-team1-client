/** 화면 경로는 여기서만 꺼낸다 (C-11) */
export const ROUTES = {
  chat: '/chat',
  collection: '/collection',
  import: '/import',
  // 화면은 카카오 로그인 작업(#11)에서 만든다
  login: '/login',
  mypage: '/mypage',
  mypageAccount: '/mypage/account',
  mypagePrivacy: '/mypage/privacy',
  mypageWithdraw: '/mypage/withdraw',
  // 약관 화면 — 마이페이지와 가입 동의(#11)가 같이 연다
  terms: '/terms',
  privacyPolicy: '/privacy-policy',
  aiConsent: '/ai-consent',
} as const;

/** 지금 주소가 그 경로이거나 그 아래 화면인가 — 하단 탭의 "지금 탭" 표시에 쓴다 */
export function isRouteActive(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}
