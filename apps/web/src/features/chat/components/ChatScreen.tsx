'use client';

/**
 * 챗봇 탭 화면 — 대화를 불러오고(C-1) 불러오는 중 · 실패를 여기서 끊는다 (C-17).
 * 불러오는 중 · 불러오기 실패 화면은 시안에 없다 — 실패는 [다시 시도하기]만 두고, 안내 글은 실패 문구의 뒷부분을 쓴다.
 */
import { Button } from '@/components/button/Button';
import { CHAT_COPY } from '@/features/chat/chat-copy';
import { useCurrentChat } from '@/features/chat/chat-queries';
import { ChatRoom } from '@/features/chat/components/ChatRoom';

export function ChatScreen() {
  const chat = useCurrentChat();

  const handleLoadOlder = () => {
    void chat.fetchNextPage();
  };

  if (chat.isPending)
    return <div aria-busy className="min-h-0 flex-[1_1_0px] bg-white" />;

  if (chat.isError)
    return (
      <div className="flex min-h-0 flex-[1_1_0px] flex-col items-center justify-center gap-12 bg-white px-20">
        <p className="typo-body-1-normal-bold text-gray-900">
          {CHAT_COPY.tryAgainLater}
        </p>
        <Button
          variant="outlined"
          size="small"
          onClick={() => void chat.refetch()}
        >
          {CHAT_COPY.retry}
        </Button>
      </div>
    );

  return (
    <div className="flex min-h-0 flex-[1_1_0px] flex-col">
      <ChatRoom
        chat={chat.data}
        hasOlder={chat.hasNextPage}
        isFetchingOlder={chat.isFetchingNextPage}
        onLoadOlder={handleLoadOlder}
      />
    </div>
  );
}
