import { type NextRequest, NextResponse } from 'next/server';

import {
  LOGOUT_API_PATH,
  logoutResponseSchema,
} from '@/features/auth/api/logout';
import {
  clearRefreshCookie,
  readRefreshCookie,
} from '@/features/auth/server/cookies';
import {
  forbiddenOriginResponse,
  isSameOrigin,
  upstreamErrorResponse,
} from '@/features/auth/server/responses';
import { api } from '@/lib/api/client';

/**
 * 이 기기의 리프레시 토큰을 서버에서 지우고 쿠키도 지운다(다른 기기는 그대로).
 * 서버에 닿지 못해도 쿠키는 지운다 — 이 브라우저는 로그아웃되고, 실패는 화면에 알린다.
 */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return forbiddenOriginResponse();

  const refreshToken = readRefreshCookie(request);
  let response = new NextResponse(null, { status: 204 });
  if (refreshToken !== null) {
    try {
      await api.post(LOGOUT_API_PATH, logoutResponseSchema, {
        body: { refreshToken },
      });
    } catch (error) {
      response = upstreamErrorResponse(error);
    }
  }
  clearRefreshCookie(request, response);
  return response;
}
