/**
 * 정리 중 안내 — 마지막 답변 아래에 붙는다 (서버 스펙 2절 "정리 중 안내").
 * 시안 `Notice`(2381:37302): 안쪽 12 · 모서리 12 · 바탕 `Surface/Neutral/Secondary`(= gray-500 8%) · 글자 `Label 1/Reading - Regular` Tertiary.
 */
import { CHAT_COPY } from '@/features/chat/chat-copy';

export function ProcessingNotice() {
  return (
    <p className="w-full rounded-12 bg-gray-500/8 p-12 typo-label-1-reading-regular text-gray-700/61">
      {CHAT_COPY.processingNotice}
    </p>
  );
}
