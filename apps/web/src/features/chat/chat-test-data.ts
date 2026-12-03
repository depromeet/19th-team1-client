import {
  type ChatMessage,
  type DailyLimit,
  dailyLimitSchema,
  messageSchema,
  type Reference,
  referenceSchema,
} from '@/features/chat/api/chat-message.schema';
import { buildFromSchema } from '@/test-utils/schema-data';

// 테스트용 채팅 응답 데이터 — 응답 스키마를 통과시켜 만든다 (C-45)

export function buildMessage(overrides: Partial<ChatMessage> = {}) {
  return buildFromSchema(
    messageSchema,
    {
      id: 1,
      role: 'ASSISTANT',
      status: 'DONE',
      content: '답변',
      failCode: null,
      retryable: false,
      createdAt: '2026-12-12T03:00:10Z',
      references: [],
    },
    overrides,
  );
}

// 삭제 여부로 모양이 갈리는 유니온이라 buildFromSchema(객체 스키마용) 대신 바로 통과시킨다
export function buildReference(overrides: Partial<Reference> = {}) {
  return referenceSchema.parse({
    savedItemId: 55,
    deleted: false,
    title: '노션 회의록 템플릿',
    savedAt: '2026-11-20T01:00:00Z',
    originalUrl: 'https://example.com/notion',
    cited: true,
    memoOnly: false,
    ...overrides,
  });
}

export function buildDailyLimit(overrides: Partial<DailyLimit> = {}) {
  return buildFromSchema(
    dailyLimitSchema,
    { used: 0, limit: 30, resetAt: '2026-12-12T15:00:00Z' },
    overrides,
  );
}
