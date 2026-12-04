/**
 * 외부 AI 전송 동의를 철회한 동안 입력창 위에 두는 안내 (COMMON-03).
 * 시안 `Notice/동의 철회`(2381:37968 · 2439:8417): 안쪽 12 · 사이 8 · 모서리 12 · 바탕 `Surface/Neutral/Secondary` ·
 * 글자 `Label 1/Reading - Regular` Tertiary · [다시 동의하기] `Button` Outlined · Small.
 */
import { Button } from '@/components/button/Button';
import { CHAT_COPY } from '@/features/chat/chat-copy';

interface ConsentWithdrawnNoticeProps {
  /** [다시 동의하기] — '개인정보 및 데이터 관리'로 간다 */
  onReagree: () => void;
}

export function ConsentWithdrawnNotice({
  onReagree,
}: ConsentWithdrawnNoticeProps) {
  return (
    <div className="flex flex-col items-start gap-8 rounded-12 bg-gray-500/8 p-12">
      <p className="typo-label-1-reading-regular text-gray-700/61">
        {CHAT_COPY.consentWithdrawnNotice}
      </p>
      <Button type="button" variant="outlined" size="small" onClick={onReagree}>
        {CHAT_COPY.reagree}
      </Button>
    </div>
  );
}
