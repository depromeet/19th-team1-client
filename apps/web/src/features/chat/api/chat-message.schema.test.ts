// 잡으려는 실패: 서버 스펙 초안의 응답 예시를 스키마가 계약 불일치로 거부하거나, 깨진 응답을 통과시키는 것
import { describe, expect, it } from 'vitest';

import {
  messageSchema,
  referenceSchema,
} from '@/features/chat/api/chat-message.schema';
import { getCurrentChatSchema } from '@/features/chat/api/get-current-chat.schema';
import { sendMessageSchema } from '@/features/chat/api/send-message.schema';

// 「API 스펙 — 채팅 (초안)」 2절 메시지 예시 그대로 (주소만 바꿈)
const specMessage = {
  id: 102,
  role: 'ASSISTANT',
  status: 'DONE',
  content:
    '노션 회의록 템플릿을 저장해 두셨어요. 안건 · 결정 · 할 일 칸이 나뉜 양식이에요.',
  failCode: null,
  retryable: false,
  createdAt: '2026-12-12T03:00:10Z',
  references: [
    {
      savedItemId: 55,
      title: '노션 회의록 템플릿',
      savedAt: '2026-11-20T01:00:00Z',
      originalUrl: 'https://example.com/a',
      cited: true,
      memoOnly: false,
      deleted: false,
    },
    {
      savedItemId: 31,
      title: '주간 회고 양식',
      savedAt: '2026-11-20T02:00:00Z',
      originalUrl: 'https://example.com/b',
      cited: false,
      memoOnly: true,
      deleted: false,
    },
  ],
};

const dailyLimit = { used: 5, limit: 30, resetAt: '2026-12-12T15:00:00Z' };

describe('채팅 응답 스키마', () => {
  it('스펙의 C-1 · C-2 응답 예시를 받는다', () => {
    expect(
      getCurrentChatSchema.safeParse({
        chatId: 7,
        hasSavedItems: true,
        hasProcessingItems: false,
        dailyLimit,
        messages: [specMessage],
        hasMore: false,
      }).success,
    ).toBe(true);

    expect(
      sendMessageSchema.safeParse({
        chatId: 7,
        question: {
          ...specMessage,
          id: 101,
          role: 'USER',
          content: '회의록 템플릿 저장한 거 있었지?',
          references: [],
        },
        answer: {
          ...specMessage,
          status: 'FAILED',
          failCode: 'LIMIT_EXCEEDED',
          content: '',
          references: [],
        },
        dailyLimit,
        hasProcessingItems: false,
      }).success,
    ).toBe(true);
  });

  it('질문한 적 없는 대화는 chatId 가 null 이다', () => {
    expect(
      getCurrentChatSchema.safeParse({
        chatId: null,
        hasSavedItems: false,
        hasProcessingItems: false,
        dailyLimit,
        messages: [],
        hasMore: false,
      }).success,
    ).toBe(true);
  });

  it('삭제된 저장물은 제목 · 주소가 null 이고 메모 뱃지가 없어야 하며, 삭제되지 않았는데 null 이면 거부한다', () => {
    const deleted = {
      savedItemId: 9,
      deleted: true,
      title: null,
      savedAt: '2026-11-20T01:00:00Z',
      originalUrl: null,
      cited: false,
      memoOnly: false,
    };
    expect(referenceSchema.safeParse(deleted).success).toBe(true);
    expect(
      referenceSchema.safeParse({ ...deleted, deleted: false }).success,
    ).toBe(false);
    expect(
      referenceSchema.safeParse({ ...deleted, memoOnly: true }).success,
    ).toBe(false);
  });

  it('모르는 상태 · 실패 코드는 거부한다', () => {
    expect(
      messageSchema.safeParse({ ...specMessage, status: 'CANCELED' }).success,
    ).toBe(false);
    expect(
      messageSchema.safeParse({
        ...specMessage,
        status: 'FAILED',
        failCode: 'TIMEOUT',
      }).success,
    ).toBe(false);
  });
});
