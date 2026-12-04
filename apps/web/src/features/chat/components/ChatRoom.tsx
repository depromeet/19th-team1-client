'use client';

/**
 * 불러온 대화를 그리고 보내기 · 다시 묻기 · 새 대화를 잇는다 (서버 스펙 6절 "웹이 따르는 흐름").
 * 만드는 중인 답변이 있으면 끝날 때까지 다시 부르고(C-3), 그동안 입력과 [새 대화 시작하기]를 막는다.
 * 결과를 아는 실패는 대화 안에 그리고(실패 답변 · 보내지 못한 질문), 그 밖의 실패는 입력창 위 토스트로 알린다 (C-25).
 * 외부 AI 전송 동의를 철회했으면(내 정보 A-5 `aiTransferAgreed`) 이전 대화만 보이고, 입력창은 꺼지고, 막은 버튼은 안내 창을 띄운다 (COMMON-03).
 */
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { InfiniteData } from '@tanstack/react-query';

import { Toast } from '@/components/toast/Toast';
import { useMyInfo } from '@/features/auth/auth-queries';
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
import { ConsentRequiredDialog } from '@/features/chat/components/ConsentRequiredDialog';
import { ConsentWithdrawnNotice } from '@/features/chat/components/ConsentWithdrawnNotice';
import {
  canSendQuestion,
  canStartNewChat,
  findGeneratingMessage,
  flattenMessages,
  isConsentRequiredError,
  shouldShowProcessingNotice,
} from '@/features/chat/utils';
import { ROUTES } from '@/lib/routes';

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
  // 내 정보를 못 받아도 채팅은 쓴다 — 닉네임 없이 인사하고, 철회 여부는 서버의 403 으로 다시 안다
  const myInfo = useMyInfo();
  const router = useRouter();
  const [isConsentDialogOpen, setIsConsentDialogOpen] = useState(false);

  // 첫 쪽이 가장 최근 — 한도 · 저장물 · 정리 중 값은 늘 이 쪽이 최신이다
  const [latest] = chat.pages;
  const messages = flattenMessages(chat.pages);
  const generating = findGeneratingMessage(messages);
  useAnswerPolling(generating === null ? null : generating.id);

  const nickname = myInfo.data === undefined ? null : myInfo.data.nickname;
  const isConsentWithdrawn =
    myInfo.data !== undefined && !myInfo.data.aiTransferAgreed;
  // 동의가 없어 막힌 실패면 내 정보를 다시 받아 철회 화면으로 바꾼다
  const isConsentBlocked =
    isConsentRequiredError(sendQuestion.error) ||
    isConsentRequiredError(retryAnswer.error);
  const unsentQuestion =
    sendQuestion.error instanceof QuestionNotSentError
      ? sendQuestion.error.content
      : null;
  // 403 이 철회 때문이면(내 정보를 다시 받아 확인) 토스트 대신 철회 화면이 알린다. 필수 약관 동의 남음이면 토스트를 그대로 띄운다
  const hasActionError =
    !(isConsentBlocked && isConsentWithdrawn) &&
    ((sendQuestion.isError && unsentQuestion === null) ||
      retryAnswer.isError ||
      startNewChat.isError);
  const isBusy =
    sendQuestion.isPending || retryAnswer.isPending || startNewChat.isPending;
  const canSend =
    latest !== undefined &&
    !isBusy &&
    !isConsentWithdrawn &&
    canSendQuestion(latest, messages);

  // 새 동작을 시작하면 앞 동작의 실패 토스트는 내린다
  const clearActionErrors = () => {
    sendQuestion.reset();
    retryAnswer.reset();
    startNewChat.reset();
  };

  const refetchConsentOnBlock = (error: Error) => {
    if (isConsentRequiredError(error)) void myInfo.refetch();
  };

  // 보내지 못한 질문의 [다시 시도하기]도 이 길로 온다 — 철회 중이면 보내지 않고 안내 창을 띄운다
  const handleSend = (question: string) => {
    if (isConsentWithdrawn) {
      setIsConsentDialogOpen(true);
      return;
    }
    clearActionErrors();
    sendQuestion.mutate(question, { onError: refetchConsentOnBlock });
  };

  const handleRetry = (messageId: number) => {
    if (isConsentWithdrawn) {
      setIsConsentDialogOpen(true);
      return;
    }
    clearActionErrors();
    retryAnswer.mutate(messageId, { onError: refetchConsentOnBlock });
  };

  const handleReagree = () => router.push(ROUTES.mypagePrivacy);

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
          <ChatWelcome
            hasSavedItems={latest.hasSavedItems}
            nickname={nickname}
          />
        }
      />
      {isConsentWithdrawn && (
        <div className="px-20 pt-16">
          <ConsentWithdrawnNotice onReagree={handleReagree} />
        </div>
      )}
      {hasActionError && (
        <Toast variant="cautionary" className="mx-20">
          {CHAT_COPY.tryAgainLater}
        </Toast>
      )}
      <ChatComposer
        disabled={!canSend}
        placeholder={
          isConsentWithdrawn
            ? CHAT_COPY.consentWithdrawnPlaceholder
            : CHAT_COPY.placeholder
        }
        onSend={handleSend}
      />
      <ConsentRequiredDialog
        open={isConsentDialogOpen}
        onOpenChange={setIsConsentDialogOpen}
        onReagree={handleReagree}
      />
    </div>
  );
}
