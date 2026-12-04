'use client';

/**
 * 대화 — 오래된 것부터 위에서 아래로, 늘 최신(맨 아래)을 보여 준다 (CHAT-07, 서버 스펙 6절).
 * 맨 위에 닿으면 앞의 메시지를 더 받고, 받은 만큼 스크롤을 내려 보던 자리를 지킨다.
 * 시안 `Content`: 좌우 20 · 아래 16 · 말 사이 24 (위 64 는 ⋯ 버튼 머리 줄이 가진다).
 */
import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react';

import { Button } from '@/components/button/Button';
import type { ChatMessage } from '@/features/chat/api/chat-message.schema';
import { CHAT_COPY } from '@/features/chat/chat-copy';
import { BotBubble } from '@/features/chat/components/BotBubble';
import { BotMessage } from '@/features/chat/components/BotMessage';
import { UserMessage } from '@/features/chat/components/UserMessage';
import { canRetryAnswer } from '@/features/chat/utils';

interface OlderMessages {
  hasMore: boolean;
  isFetching: boolean;
  onLoad: () => void;
}

interface ChatMessageListProps {
  messages: readonly ChatMessage[];
  /** 마지막 답변 아래에 정리 중 안내를 붙일까 — `shouldShowProcessingNotice` */
  showProcessingNotice: boolean;
  /** 응답을 못 받았고 서버에도 없던 질문 — 실패 안내와 [다시 시도하기]로 다시 보낸다 (서버 스펙 C-2) */
  unsentQuestion: string | null;
  older: OlderMessages;
  onRetry: (messageId: number) => void;
  onResend: (question: string) => void;
  /** 대화가 비었을 때 그릴 것 */
  empty: ReactNode;
}

export function ChatMessageList({
  messages,
  showProcessingNotice,
  unsentQuestion,
  older,
  onRetry,
  onResend,
  empty,
}: ChatMessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  /** 앞 메시지를 받기 직전의 전체 높이 — 받은 뒤 늘어난 만큼 스크롤을 내린다 */
  const heightBeforeOlderRef = useRef<number | null>(null);

  const last = messages.at(-1);
  const [first] = messages;
  const firstId = first === undefined ? null : first.id;
  const lastId = last === undefined ? null : last.id;
  // 새 말이 붙거나 마지막 답변의 상태가 바뀌면 맨 아래로 간다
  const tailKey = `${lastId ?? ''}:${last === undefined ? '' : last.status}:${unsentQuestion ?? ''}`;
  const { hasMore, isFetching, onLoad } = older;

  // 스크롤은 화면(DOM) 일이라 효과에서 한다 (C-18)
  useEffect(() => {
    const scroll = scrollRef.current;
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
  }, [tailKey]);

  // 앞 메시지가 위에 붙은 뒤, 그리기 전에 보던 자리로 맞춘다
  useLayoutEffect(() => {
    const scroll = scrollRef.current;
    const before = heightBeforeOlderRef.current;
    if (!scroll || before === null) return;
    scroll.scrollTop += scroll.scrollHeight - before;
    heightBeforeOlderRef.current = null;
  }, [firstId]);

  // 맨 위가 보이면 앞 메시지를 더 받는다 — 브라우저 관찰자라 효과에서 한다 (C-18)
  useEffect(() => {
    const scroll = scrollRef.current;
    const top = topRef.current;
    if (!scroll || !top || !hasMore || isFetching) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry === undefined || !entry.isIntersecting) return;
        heightBeforeOlderRef.current = scroll.scrollHeight;
        onLoad();
      },
      { root: scroll },
    );
    observer.observe(top);
    return () => observer.disconnect();
  }, [hasMore, isFetching, onLoad]);

  const isEmpty = messages.length === 0 && unsentQuestion === null;

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
      <div ref={topRef} aria-hidden />
      {isEmpty ? (
        empty
      ) : (
        <ol className="flex flex-col gap-24 px-20 pb-16">
          {messages.map((message) => (
            <li key={message.id}>
              {message.role === 'USER' ? (
                <UserMessage content={message.content} />
              ) : (
                <BotMessage
                  message={message}
                  canRetry={canRetryAnswer(message, messages)}
                  showProcessingNotice={
                    showProcessingNotice && message.id === lastId
                  }
                  onRetry={onRetry}
                />
              )}
            </li>
          ))}
          {unsentQuestion !== null && (
            <li className="flex flex-col gap-24">
              <UserMessage content={unsentQuestion} />
              <BotBubble>
                <p className="typo-body-1-normal-bold text-gray-900">
                  {CHAT_COPY.answerFailed}
                </p>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => onResend(unsentQuestion)}
                >
                  {CHAT_COPY.retry}
                </Button>
              </BotBubble>
            </li>
          )}
        </ol>
      )}
    </div>
  );
}
