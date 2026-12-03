/**
 * 대화가 비었을 때 (CHAT-05).
 * - 저장물 있음(시안 2381:37179): 그림 64 · 인사 `Heading 1/Bold` 가운데, 사이 24
 * - 저장물 0개(시안 2381:37167): 안내 `Heading 1/Bold` 가운데 · 점선 카드(111×148, 모서리 12) 안 [첫 링크 담기] 둥근 버튼, 사이 32
 * ⚠️ 인사 그림은 시안에 이미지로만 있어 자리만 회색 칸으로 둔다. 닉네임은 내 정보 API(A-5)가 아직 없어 없으면 빼고 인사한다.
 * ⚠️ [첫 링크 담기]는 링크 저장(가져오기 스펙)을 아직 붙이지 않아 꺼 둔다.
 * ⚠️ C-56 예외: 카드 크기 111×148 · 점선 색 `color/azure/86`(#d3d9e2) · 기울기는 토큰에 없어 시안 값 그대로 쓴다.
 */
import { PlusIcon } from '@/components/icons/PlusIcon';
import { CHAT_COPY } from '@/features/chat/chat-copy';

interface ChatWelcomeProps {
  hasSavedItems: boolean;
  nickname: string | null;
}

export function ChatWelcome({ hasSavedItems, nickname }: ChatWelcomeProps) {
  if (!hasSavedItems)
    return (
      <div className="flex flex-col items-center gap-32 px-20 pt-56 text-center">
        <p className="typo-heading-1-bold whitespace-pre-line text-gray-900">
          {CHAT_COPY.noSavedItems}
        </p>
        <div className="flex h-[148px] w-[111px] -rotate-3 items-center justify-center rounded-12 border border-dashed border-[#d3d9e2]">
          <button
            type="button"
            aria-label={CHAT_COPY.addFirstLink}
            disabled
            className="flex size-dimension-40 items-center justify-center rounded-full bg-[#0066ff] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            <PlusIcon className="size-dimension-18" />
          </button>
        </div>
      </div>
    );

  const greeting =
    nickname === null
      ? CHAT_COPY.greeting
      : `${nickname}님 ${CHAT_COPY.greeting}`;

  return (
    <div className="flex flex-col items-center gap-24 px-20 pt-56 text-center">
      <span
        aria-hidden
        className="size-dimension-64 rounded-16 bg-gray-500/8"
      />
      <p className="typo-heading-1-bold text-gray-900">{greeting}</p>
    </div>
  );
}
