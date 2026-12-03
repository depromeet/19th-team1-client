'use client';

/**
 * 불러온 대화를 그리고 보내기 · 다시 묻기 · 새 대화를 잇는다 (서버 스펙 6절 "웹이 따르는 흐름").
 * 만드는 중인 답변이 있으면 끝날 때까지 다시 부르고(C-3), 그동안 입력과 [새 대화 시작하기]를 막는다.
 * 결과를 아는 실패는 대화 안에 그리고(실패 답변 · 보내지 못한 질문), 그 밖의 실패는 입력창 위 토스트로 알린다 (C-25).
 */
import type { InfiniteData } from '@tanstack/react-query';

import { Toast } from '@/components/toast/Toast';
import type { CurrentChatPage } from '@/features/chat/api/get-current-chat.schema';
import { CHAT_COPY } from '@/features/chat/chat-copy';
import {
  QuestionNotSentError,
  useAnswerPolling,
  useRetryAnswer,
  useSendQuestion,
  useStartNewChat,
} from '@/features/chat/chat-queries';
import { ChatComposer } from '@/features/chat/components/ChatComposer';
import { ChatMenu } from '@/features/chat/components/ChatMenu';
import { ChatMessageList } from '@/features/chat/components/ChatMessageList';
import { ChatWelcome } from '@/features/chat/components/ChatWelcome';
import {
  canSendQuestion,
  canStartNewChat,
  findGeneratingMessage,
  flattenMessages,
  shouldShowProcessingNotice,
} from '@/features/chat/utils';

interface ChatRoomProps {
  chat: InfiniteData<CurrentChatPage>;
  hasOlder: boolean;
  isFetchingOlder: boolean;
  onLoadOlder: () => void;
}

export function ChatRoom({
  chat,
  hasOlder,
  isFetchingOlder,
  onLoadOlder,
}: ChatRoomProps) {
  const sendQuestion = useSendQuestion();
  const retryAnswer = useRetryAnswer();
  const startNewChat = useStartNewChat();

  // 첫 쪽이 가장 최근 — 한도 · 저장물 · 정리 중 값은 늘 이 쪽이 최신이다
  const [latest] = chat.pages;
  const messages = flattenMessages(chat.pages);
  const generating = findGeneratingMessage(messages);
  useAnswerPolling(generating?.id ?? null);

  const unsentQuestion =
    sendQuestion.error instanceof QuestionNotSentError
      ? sendQuestion.error.content
      : null;
  const hasActionError =
    (sendQuestion.isError && unsentQuestion === null) ||
    retryAnswer.isError ||
    startNewChat.isError;
  const isBusy =
    sendQuestion.isPending || retryAnswer.isPending || startNewChat.isPending;
  const canSend =
    latest !== undefined && !isBusy && canSendQuestion(latest, messages);

  // 새 동작을 시작하면 앞 동작의 실패 토스트는 내린다
  const clearActionErrors = () => {
    sendQuestion.reset();
    retryAnswer.reset();
    startNewChat.reset();
  };

  const handleSend = (question: string) => {
    clearActionErrors();
    sendQuestion.mutate(question);
  };

  const handleRetry = (messageId: number) => {
    clearActionErrors();
    retryAnswer.mutate(messageId);
  };

  const handleStartNewChat = () => {
    clearActionErrors();
    startNewChat.mutate();
  };

  if (latest === undefined) return null;

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      {/* 시안은 ⋯ 버튼이 내용 위 8 · 아래 16 자리에 있다 — 대화가 스크롤돼도 겹치지 않게 머리 줄로 뺀다 */}
      <header className="flex justify-end px-20 pt-8 pb-16">
        <ChatMenu
          dailyLimit={latest.dailyLimit}
          canStartNewChat={!isBusy && canStartNewChat(messages)}
          onStartNewChat={handleStartNewChat}
          className="relative z-10"
        />
      </header>
      <ChatMessageList
        messages={messages}
        showProcessingNotice={shouldShowProcessingNotice(latest, messages)}
        unsentQuestion={unsentQuestion}
        older={{
          hasMore: hasOlder,
          isFetching: isFetchingOlder,
          onLoad: onLoadOlder,
        }}
        onRetry={handleRetry}
        onResend={handleSend}
        empty={
          // 닉네임은 내 정보 API(A-5)가 아직 없어 넘기지 않는다
          <ChatWelcome hasSavedItems={latest.hasSavedItems} nickname={null} />
        }
      />
      {hasActionError && (
        <Toast variant="cautionary" className="mx-20">
          {CHAT_COPY.tryAgainLater}
        </Toast>
      )}
      <ChatComposer disabled={!canSend} onSend={handleSend} />
    </div>
  );
}
