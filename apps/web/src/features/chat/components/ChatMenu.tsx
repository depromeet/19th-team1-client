'use client';

/**
 * 오른쪽 위 ⋯ 메뉴 — 하루 질문 한도와 [새 대화 시작하기] (CHAT-07, 시안 2381:37340 · 37379 · 37421).
 * - 한도: 제목 `Body 1 Normal/Bold` · 설명 `Label 2/Regular` · 막대(높이 8, 모서리 끝까지) · "5/30" `Label 2/Medium`, 글자 `foreground/inactive/primary`
 * - 답변을 만드는 동안 [새 대화 시작하기]는 꺼진다 (CHAT-07)
 * - 누르면 확인 창을 띄운다 (CHAT-07 · 12/3)
 * ⚠️ C-56 예외: 메뉴 폭 260 · 막대 채움 #0066ff 는 토큰에 없어 시안 값 그대로 쓴다. 한도 제목의 #000000 은 gray-900 으로 둔다.
 */
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/button/Button';
import { Dialog } from '@/components/dialog/Dialog';
import { Divider } from '@/components/divider/Divider';
import { MoreHorizontalIcon } from '@/components/icons/MoreHorizontalIcon';
import { Menu } from '@/components/menu/Menu';
import { MenuItem } from '@/components/menu/MenuItem';
import { TextButton } from '@/components/text-button/TextButton';
import type { DailyLimit } from '@/features/chat/api/chat-message.schema';
import { CHAT_COPY } from '@/features/chat/chat-copy';

interface ChatMenuProps {
  dailyLimit: DailyLimit;
  canStartNewChat: boolean;
  onStartNewChat: () => void;
  /** 밖에서 자리를 잡을 때만 (C-60) */
  className?: string;
}

function DailyLimitMeter({ used, limit }: DailyLimit) {
  const ratio = limit > 0 ? Math.min(used / limit, 1) : 1;

  return (
    <div className="flex flex-col gap-10 py-8">
      <div className="flex flex-col gap-4">
        <p className="typo-body-1-normal-bold text-gray-900">
          {CHAT_COPY.dailyLimitTitle}
        </p>
        <p className="typo-label-2-regular text-foreground-inactive-primary">
          {CHAT_COPY.dailyLimitDescription}
        </p>
      </div>
      <div className="flex items-center gap-16">
        <div
          role="progressbar"
          aria-label={CHAT_COPY.dailyLimitTitle}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={used}
          className="h-8 flex-1 overflow-hidden rounded-full bg-surface-disable-primary"
        >
          <div
            className="h-full rounded-full bg-[#0066ff]"
            style={{ width: `${ratio * 100}%` }}
          />
        </div>
        <span className="typo-label-2-medium text-foreground-inactive-primary">
          {`${used}/${limit}`}
        </span>
      </div>
    </div>
  );
}

export function ChatMenu({
  dailyLimit,
  canStartNewChat,
  onStartNewChat,
  className,
}: ChatMenuProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 메뉴 밖을 누르거나 Esc 를 누르면 닫는다 — 문서 전체 이벤트라 효과에서 한다 (C-18)
  useEffect(() => {
    if (!isMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        (containerRef.current === null ||
          !containerRef.current.contains(event.target))
      )
        setIsMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleOpenConfirm = () => {
    setIsMenuOpen(false);
    setIsConfirmOpen(true);
  };

  const handleConfirm = () => {
    setIsConfirmOpen(false);
    onStartNewChat();
  };

  return (
    <div ref={containerRef} className={className}>
      <Button
        variant="outlined"
        size="medium"
        icon={MoreHorizontalIcon}
        aria-label={CHAT_COPY.moreLabel}
        aria-expanded={isMenuOpen}
        onClick={() => setIsMenuOpen((open) => !open)}
      />
      {isMenuOpen && (
        <Menu className="absolute top-full right-0 mt-8 w-[260px]">
          <DailyLimitMeter {...dailyLimit} />
          <Divider variant="normal" />
          <MenuItem disabled={!canStartNewChat} onClick={handleOpenConfirm}>
            {CHAT_COPY.startNewChat}
          </MenuItem>
        </Menu>
      )}
      <Dialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={CHAT_COPY.newChatConfirmTitle}
        description={CHAT_COPY.newChatConfirmDescription}
        actions={
          <>
            <TextButton
              color="assistive"
              onClick={() => setIsConfirmOpen(false)}
            >
              {CHAT_COPY.cancel}
            </TextButton>
            <TextButton color="primary" onClick={handleConfirm}>
              {CHAT_COPY.startNewChat}
            </TextButton>
          </>
        }
      />
    </div>
  );
}
