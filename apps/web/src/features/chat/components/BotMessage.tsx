/**
 * 챗봇 답변 하나 — 상태마다 시안 화면이 다르다 (PRD 4-4 화면 상태 · CHAT-06).
 * - 만드는 중: 봇 그림 옆에 "모아둔 정보를 살펴보고 있어요." (시안 2381:37217, `Label 1 Reading/Medium` Tertiary)
 * - 실패(하루 사용량 초과 · 그 밖의 오류): 굵은 안내, 그 밖의 오류만 [다시 시도하기] (시안 2381:37510 · 37453)
 * - 완료: 답변 글 · 관련 저장물 · 정리 중 안내 (시안 2381:37228 · 37437)
 * 로딩 애니메이션은 시안에 없어 아직 그리지 않는다.
 */
import { Button } from '@/components/button/Button';
import type { ChatMessage } from '@/features/chat/api/chat-message.schema';
import { CHAT_COPY } from '@/features/chat/chat-copy';
import { AnswerContent } from '@/features/chat/components/AnswerContent';
import { BotBubble } from '@/features/chat/components/BotBubble';
import { ProcessingNotice } from '@/features/chat/components/ProcessingNotice';
import { RelatedItemList } from '@/features/chat/components/RelatedItemList';

interface BotMessageProps {
  message: ChatMessage;
  /** [다시 시도하기]를 보일까 — `canRetryAnswer` */
  canRetry: boolean;
  /** 정리 중 안내를 붙일까 — `shouldShowProcessingNotice` 이고 이 답변이 마지막일 때 */
  showProcessingNotice: boolean;
  onRetry: (messageId: number) => void;
}

export function BotMessage({
  message,
  canRetry,
  showProcessingNotice,
  onRetry,
}: BotMessageProps) {
  if (message.status === 'GENERATING')
    return (
      <div role="status" className="flex items-center gap-8">
        <span
          aria-hidden
          className="size-dimension-24 rounded-8 bg-gray-500/8"
        />
        <p className="typo-label-1-reading-medium text-gray-700/61">
          {CHAT_COPY.answerLoading}
        </p>
      </div>
    );

  if (message.status === 'FAILED')
    return (
      <BotBubble>
        <p className="typo-body-1-normal-bold text-gray-900">
          {message.failCode === 'LIMIT_EXCEEDED'
            ? CHAT_COPY.limitExceeded
            : CHAT_COPY.answerFailed}
        </p>
        {canRetry && (
          <Button
            variant="outlined"
            size="small"
            onClick={() => onRetry(message.id)}
          >
            {CHAT_COPY.retry}
          </Button>
        )}
      </BotBubble>
    );

  return (
    <BotBubble>
      <AnswerContent content={message.content} />
      {message.references.length > 0 && (
        <div className="w-full">
          <RelatedItemList references={message.references} />
        </div>
      )}
      {showProcessingNotice && <ProcessingNotice />}
    </BotBubble>
  );
}
