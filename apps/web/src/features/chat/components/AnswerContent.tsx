/**
 * 답변 글 — 굵게 · 목록 · 줄바꿈만 그린다 (PRD 4-4 제약). 글은 React 글자로만 넣고 HTML 로 실행하지 않는다 (C-53).
 * 시안 `Answer Text`: 16px · 줄 높이 24 · 굵은 첫 줄은 글 안의 `**굵게**` 다 (서버 스펙 2절).
 * ⚠️ 시안 글자색은 변수 없는 #000000 — 가장 가까운 토큰 `Foreground/Neutral/Primary`(gray-900)로 둔다.
 */
import type { AnswerLine } from '@/features/chat/utils';
import { parseAnswerContent } from '@/features/chat/utils';

interface AnswerContentProps {
  content: string;
}

function Line({ line }: { line: AnswerLine }) {
  return line.map((run, index) =>
    run.bold ? (
      // 글은 바뀌지 않고 순서만 의미가 있어 자리 번호를 키로 쓴다
      <strong key={index} className="typo-body-1-normal-bold">
        {run.text}
      </strong>
    ) : (
      <span key={index}>{run.text}</span>
    ),
  );
}

export function AnswerContent({ content }: AnswerContentProps) {
  const blocks = parseAnswerContent(content);

  return (
    <div className="flex flex-col typo-body-1-normal-regular text-gray-900">
      {blocks.map((block, blockIndex) =>
        block.kind === 'list' ? (
          <ul key={blockIndex} className="list-disc pl-24">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Line line={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={blockIndex}>
            {block.lines.map((line, lineIndex) => (
              <span key={lineIndex} className="block">
                <Line line={line} />
              </span>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
