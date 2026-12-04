'use client';

/**
 * 동의를 철회한 동안 막은 버튼(채팅 [다시 시도하기])을 누르면 띄우는 안내 창 (COMMON-03).
 * 시안 `Alert`(2439:7974): 제목만 · [취소] Assistive / [다시 동의하기] Primary.
 */
import { Dialog } from '@/components/dialog/Dialog';
import { TextButton } from '@/components/text-button/TextButton';
import { CHAT_COPY } from '@/features/chat/chat-copy';

interface ConsentRequiredDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** [다시 동의하기] — '개인정보 및 데이터 관리'로 간다 */
  onReagree: () => void;
}

export function ConsentRequiredDialog({
  open,
  onOpenChange,
  onReagree,
}: ConsentRequiredDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={CHAT_COPY.consentRequiredTitle}
      description={null}
      actions={
        <>
          <TextButton color="assistive" onClick={() => onOpenChange(false)}>
            {CHAT_COPY.cancel}
          </TextButton>
          <TextButton color="primary" onClick={onReagree}>
            {CHAT_COPY.reagree}
          </TextButton>
        </>
      }
    />
  );
}
