import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // 개발 중 왼쪽 아래 Next 개발 도구 버튼이 하단 탭을 가려 끈다. 빌드 · 런타임 오류 알림은 그대로 뜬다
  devIndicators: false,
};

export default nextConfig;
