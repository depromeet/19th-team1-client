import { z } from 'zod';

/** `POST /api/v1/auth/kakao/login` 경로 */
export const KAKAO_LOGIN_API_PATH = '/auth/kakao/login';

/** 응답 — 서버 `AuthDtos.kt` 의 `LoginResponse` */
export const kakaoLoginResponseSchema = z.object({
  memberId: z.number(),
  /** 이번 로그인으로 가입했는지 */
  newMember: z.boolean(),
  /** 참이면 약관 동의를 받아야 한다(COMMON-03, 화면은 논의 중) */
  termsAgreementRequired: z.boolean(),
  accessToken: z.string().min(1),
  accessTokenExpiresAt: z.iso.datetime({ offset: true }),
  refreshToken: z.string().min(1),
  refreshTokenExpiresAt: z.iso.datetime({ offset: true }),
});

export type KakaoLoginResponse = z.infer<typeof kakaoLoginResponseSchema>;
