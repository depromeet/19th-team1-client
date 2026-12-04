import { z } from 'zod';

/** `GET /api/v1/members/me` 경로 — 서버 「API 스펙 — 인증 · 계정」 A-5 내 정보 */
export const MY_INFO_API_PATH = '/members/me';

/** 응답 — 서버 `MyInfoResponse` */
export const myInfoSchema = z.object({
  memberId: z.number(),
  /** 카카오 닉네임 — 채팅 인사 문구 "<닉네임>님" (CHAT-05) */
  nickname: z.string(),
  loginProvider: z.enum(['KAKAO']),
  /** 가린 카카오 이메일. 카카오 이메일이 없으면 null */
  email: z.string().nullable(),
  joinedAt: z.iso.datetime(),
  /** 참이면 약관 동의 화면을 띄운다. 외부 AI 전송 동의 철회만으로는 참이 되지 않는다 */
  termsAgreementRequired: z.boolean(),
  /** 거짓이면 외부 AI 전송 동의를 철회한 상태 — 채팅 질문 · 다시 묻기를 막는다 (COMMON-03) */
  aiTransferAgreed: z.boolean(),
});

export type MyInfo = z.infer<typeof myInfoSchema>;
