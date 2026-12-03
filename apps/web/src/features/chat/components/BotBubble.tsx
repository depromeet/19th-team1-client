/**
 * 챗봇 말 한 덩이의 자리 — 위에 봇 그림, 아래에 글 (시안 `Bot Message`: 세로 사이 12, 글 칸 사이 8).
 * ⚠️ 봇 그림(24 · 모서리 8)은 시안에 이미지로만 있고 받은 파일이 없어, 자리만 회색 칸으로 둔다.
 */
import type { ReactNode } from 'react';

interface BotBubbleProps {
  children: ReactNode;
}

export function BotBubble({ children }: BotBubbleProps) {
  return (
    <div className="flex flex-col items-start gap-12">
      <span aria-hidden className="size-dimension-24 rounded-8 bg-gray-500/8" />
      <div className="flex w-full flex-col items-start gap-8">{children}</div>
    </div>
  );
}
