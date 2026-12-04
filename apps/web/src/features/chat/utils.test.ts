// 잡으려는 실패: 답변 글 · 원문 주소 · 버튼 켜짐 판단이 스펙(PRD 4-4 · 채팅 API 초안)과 다르게 나뉘는 것
import { describe, expect, it } from 'vitest';

import { buildMessage, buildReference } from '@/features/chat/chat-test-data';
import {
  canRetryAnswer,
  canSendQuestion,
  canStartNewChat,
  findGeneratingMessage,
  flattenMessages,
  formatSavedDate,
  hasQuestionAfter,
  isSendableQuestion,
  MAX_QUESTION_LENGTH,
  parseAnswerContent,
  shouldShowProcessingNotice,
  splitReferences,
  toSafeExternalUrl,
} from '@/features/chat/utils';

const question = buildMessage({ id: 1, role: 'USER', content: '질문' });
const generating = buildMessage({ id: 2, status: 'GENERATING', content: '' });
const failed = buildMessage({
  id: 2,
  status: 'FAILED',
  failCode: 'ERROR',
  retryable: true,
  content: '',
});

describe('parseAnswerContent', () => {
  it('굵게 · 목록 · 줄바꿈을 나누고, 빈 줄은 문단을 나눈다', () => {
    expect(
      parseAnswerContent(
        '**찾은 정보 2개예요.**\n둘째 줄\n\n- 첫 **항목**\n- 둘째 항목\n끝',
      ),
    ).toEqual([
      {
        kind: 'paragraph',
        lines: [
          [{ text: '찾은 정보 2개예요.', bold: true }],
          [{ text: '둘째 줄', bold: false }],
        ],
      },
      {
        kind: 'list',
        items: [
          [
            { text: '첫 ', bold: false },
            { text: '항목', bold: true },
          ],
          [{ text: '둘째 항목', bold: false }],
        ],
      },
      { kind: 'paragraph', lines: [[{ text: '끝', bold: false }]] },
    ]);
  });

  it('짝이 없는 ** 와 HTML · 링크 표시는 해석하지 않고 글자 그대로 둔다', () => {
    expect(
      parseAnswerContent(
        '<img src=x onerror=alert(1)> [링크](https://a.b) **열림',
      ),
    ).toEqual([
      {
        kind: 'paragraph',
        lines: [
          [
            {
              text: '<img src=x onerror=alert(1)> [링크](https://a.b) **열림',
              bold: false,
            },
          ],
        ],
      },
    ]);
  });

  it('빈 글은 그릴 것이 없다', () => {
    expect(parseAnswerContent('')).toEqual([]);
  });
});

describe('toSafeExternalUrl', () => {
  it.each(['https://example.com/a?b=1', 'http://example.com'])(
    '%s 는 링크로 쓴다',
    (url) => {
      expect(toSafeExternalUrl(url)).toBe(new URL(url).href);
    },
  );

  it.each([
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'ftp://example.com',
    '주소 아님',
  ])('%s 는 막는다', (url) => {
    expect(toSafeExternalUrl(url)).toBeNull();
  });
});

describe('대화 상태 판단', () => {
  it('여러 쪽은 오래된 쪽부터 편다 — 첫 쪽이 가장 최근이다', () => {
    const latest = { messages: [buildMessage({ id: 3 })] };
    const older = {
      messages: [buildMessage({ id: 1 }), buildMessage({ id: 2 })],
    };
    const page = {
      chatId: 7,
      hasSavedItems: true,
      hasProcessingItems: false,
      hasMore: false,
      dailyLimit: { used: 0, limit: 30, resetAt: '2026-12-12T15:00:00Z' },
    };
    expect(
      flattenMessages([
        { ...page, ...latest },
        { ...page, ...older },
      ]).map((message) => message.id),
    ).toEqual([1, 2, 3]);
  });

  it('답변을 기다리는 동안에는 보내기 · 새 대화를 막는다', () => {
    const messages = [question, generating];
    expect(findGeneratingMessage(messages)).toMatchObject({ id: 2 });
    expect(canSendQuestion({ hasSavedItems: true }, messages)).toBe(false);
    expect(canStartNewChat(messages)).toBe(false);
  });

  it('저장물이 0개면 보내기를 막는다', () => {
    expect(canSendQuestion({ hasSavedItems: false }, [])).toBe(false);
    expect(canSendQuestion({ hasSavedItems: true }, [])).toBe(true);
  });

  it('다시 묻기는 retryable 이고 마지막 메시지일 때만', () => {
    expect(canRetryAnswer(failed, [question, failed])).toBe(true);

    const nextQuestion = buildMessage({ id: 3, role: 'USER' });
    expect(canRetryAnswer(failed, [question, failed, nextQuestion])).toBe(
      false,
    );

    const limitExceeded = {
      ...failed,
      failCode: 'LIMIT_EXCEEDED' as const,
      retryable: false,
    };
    expect(canRetryAnswer(limitExceeded, [question, limitExceeded])).toBe(
      false,
    );
  });

  it('정리 중 안내는 정리 중인 저장물이 있고 마지막이 완료된 답변일 때만', () => {
    const done = buildMessage({ id: 2 });
    const processing = { hasProcessingItems: true };
    expect(shouldShowProcessingNotice(processing, [question, done])).toBe(true);
    expect(shouldShowProcessingNotice(processing, [question, generating])).toBe(
      false,
    );
    expect(shouldShowProcessingNotice(processing, [question, failed])).toBe(
      false,
    );
    expect(shouldShowProcessingNotice(processing, [])).toBe(false);
    expect(
      shouldShowProcessingNotice({ hasProcessingItems: false }, [
        question,
        done,
      ]),
    ).toBe(false);
  });

  it('보낸 질문이 서버에 저장됐는지는 앞서 본 마지막 메시지 뒤의 질문으로 본다', () => {
    const answer = buildMessage({ id: 2 });
    expect(hasQuestionAfter([question, answer], null)).toBe(true);
    expect(hasQuestionAfter([question, answer], 2)).toBe(false);
    expect(
      hasQuestionAfter(
        [question, answer, buildMessage({ id: 3, role: 'USER' })],
        2,
      ),
    ).toBe(true);
    expect(hasQuestionAfter([], null)).toBe(false);
  });
});

describe('질문 · 관련 저장물', () => {
  it('질문은 앞뒤 공백을 뺀 1 ~ 500자만 보낼 수 있다', () => {
    expect(isSendableQuestion('   ')).toBe(false);
    expect(isSendableQuestion(` ${'가'.repeat(MAX_QUESTION_LENGTH)} `)).toBe(
      true,
    );
    expect(isSendableQuestion('가'.repeat(MAX_QUESTION_LENGTH + 1))).toBe(
      false,
    );
  });

  it('관련 저장물은 순서를 지키며 답변에 쓴 것과 관련자료로 나뉜다', () => {
    const first = buildReference({ savedItemId: 1, cited: false });
    const second = buildReference({ savedItemId: 2, cited: true });
    const third = buildReference({ savedItemId: 3, cited: false });
    expect(splitReferences([first, second, third])).toEqual({
      cited: [second],
      related: [first, third],
    });
  });

  it('저장일은 보는 사람의 지역 날짜로 2026.11.20 모양이다', () => {
    const localNoon = new Date(2026, 10, 20, 12).toISOString();
    expect(formatSavedDate(localNoon)).toBe('2026.11.20');
  });
});
