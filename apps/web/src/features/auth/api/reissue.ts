import { z } from 'zod';

/** `POST /api/v1/auth/reissue` 경로 */
export const REISSUE_API_PATH = '/auth/reissue';

/** 응답 — 서버 `AuthDtos.kt` 의 `TokenResponse`. 쓴 리프레시 토큰은 폐기되고 새 토큰이 온다 */
export const reissueResponseSchema = z.object({
  accessToken: z.string().min(1),
  accessTokenExpiresAt: z.iso.datetime({ offset: true }),
  refreshToken: z.string().min(1),
  refreshTokenExpiresAt: z.iso.datetime({ offset: true }),
});

export type ReissueResponse = z.infer<typeof reissueResponseSchema>;
