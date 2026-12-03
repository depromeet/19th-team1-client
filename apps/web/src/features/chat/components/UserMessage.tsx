/**
 * 보낸 질문 말풍선 — 시안 `Chat/User Message`: 오른쪽 정렬 · 안쪽 12/16 · 모서리 16 · 바탕 `Surface/Neutral/Tertiary`(= gray-500 5%) · `Body 1/Normal - Regular`.
 * 사용자 글은 글자로만 넣는다 (C-53).
 */
interface UserMessageProps {
  content: string;
}

export function UserMessage({ content }: UserMessageProps) {
  return (
    <div className="flex justify-end">
      <p className="max-w-full rounded-16 bg-gray-500/5 px-16 py-12 typo-body-1-normal-regular break-words whitespace-pre-wrap text-gray-900">
        {content}
      </p>
    </div>
  );
}
