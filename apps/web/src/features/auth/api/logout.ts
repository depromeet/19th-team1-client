import { z } from 'zod';

/** `POST /api/v1/auth/logout` 경로 */
export const LOGOUT_API_PATH = '/auth/logout';

/** 응답 — 204, 본문 없음. 모르는 토큰이어도 204 다 */
export const logoutResponseSchema = z.null();
