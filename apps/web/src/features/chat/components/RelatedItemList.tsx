/**
 * 답변 아래 관련 저장물 목록 (CHAT-02). 답변에 쓴 것 먼저, 그 밖은 "관련자료" 글자 아래에 둔다(시안 2381:37284).
 * 시안 `Chat/Related Item`: 안쪽 12 · 사이 12 · 모서리 12 · 제목 `Body 2/Normal - Medium` · 저장일 `Caption 1/Medium` Quaternary · 꺾쇠 20.
 * 누르면 원문을 새 탭으로 열고 원문 열기(S-4)를 보낸다 — 주소는 `http(s):` 만 링크로 그린다 (C-53).
 * ⚠️ C-56 예외: 칸 바탕 #f8f8f8 · "관련자료"와 삭제 글자의 투명도(50% · 60%)는 시안에 변수가 없어 시안 값 그대로 쓴다.
 */
import { ContentBadge } from '@/components/content-badge/ContentBadge';
import { ChevronRightSmallIcon } from '@/components/icons/ChevronRightSmallIcon';
import type { Reference } from '@/features/chat/api/chat-message.schema';
import { CHAT_COPY } from '@/features/chat/chat-copy';
import { useOpenOriginal } from '@/features/chat/chat-queries';
import {
  formatSavedDate,
  splitReferences,
  toSafeExternalUrl,
} from '@/features/chat/utils';

interface RelatedItemListProps {
  references: readonly Reference[];
}

interface ItemGroupProps extends RelatedItemListProps {
  /** 원문을 연 저장물 id */
  onOpen: (savedItemId: number) => void;
}

interface RelatedItemProps {
  reference: Reference;
  onOpen: ItemGroupProps['onOpen'];
}

const ITEM_CLASS =
  'flex items-center gap-12 rounded-12 bg-[#f8f8f8] p-12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900';

function SavedDate({ savedAt }: { savedAt: string }) {
  return (
    <span className="typo-caption-1-medium text-gray-700/28">
      {formatSavedDate(savedAt)}
    </span>
  );
}

function RelatedItem({ reference, onOpen }: RelatedItemProps) {
  if (reference.deleted)
    return (
      <div className={ITEM_CLASS}>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="typo-body-2-normal-medium text-gray-700/60">
            {CHAT_COPY.deletedItem}
          </span>
          <SavedDate savedAt={reference.savedAt} />
        </div>
      </div>
    );

  const href = toSafeExternalUrl(reference.originalUrl);
  const body = (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <span className="flex items-center gap-6">
        {reference.memoOnly && (
          <ContentBadge variant="solid" color="accent" size="xsmall">
            {CHAT_COPY.memoBadge}
          </ContentBadge>
        )}
        <span className="truncate typo-body-2-normal-medium text-gray-900">
          {reference.title}
        </span>
      </span>
      <SavedDate savedAt={reference.savedAt} />
    </div>
  );

  // 열 수 없는 주소면 링크 없이 제목만 — 누를 곳처럼 보이지 않게 꺾쇠도 뺀다
  if (href === null) return <div className={ITEM_CLASS}>{body}</div>;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={ITEM_CLASS}
      // 새 탭은 링크가 연다 — 그 뒤에 보낸다 (스펙 S-4)
      onClick={() => onOpen(reference.savedItemId)}
    >
      {body}
      <ChevronRightSmallIcon className="size-dimension-20 shrink-0 text-gray-700/28" />
    </a>
  );
}

function ItemGroup({ references, onOpen }: ItemGroupProps) {
  return (
    <ul className="flex flex-col gap-8">
      {references.map((reference) => (
        <li key={reference.savedItemId}>
          <RelatedItem reference={reference} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}

export function RelatedItemList({ references }: RelatedItemListProps) {
  const { mutate: openOriginal } = useOpenOriginal();
  const { cited, related } = splitReferences(references);

  return (
    <div className="flex flex-col gap-8 py-8">
      {cited.length > 0 && (
        <ItemGroup references={cited} onOpen={openOriginal} />
      )}
      {related.length > 0 && (
        <section className="flex flex-col gap-8">
          <h3 className="typo-caption-1-medium text-gray-700/50">
            {CHAT_COPY.relatedLabel}
          </h3>
          <ItemGroup references={related} onOpen={openOriginal} />
        </section>
      )}
    </div>
  );
}
