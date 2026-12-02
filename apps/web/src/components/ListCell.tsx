/**
 * ⚠️ 임시 시안 값 — 시안 `List Cell` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 시안 Vertical Padding=Medium · Variant=Inset, 오른쪽 꺾쇠: 위아래 12 · 글자 `Body 1 Normal/Medium` `Foreground/Neutral/Primary`(= gray-900) ·
 * 꺾쇠 8×16 `chevronRightTightSmall` `Foreground/Neutral/Quaternary`(= gray-700 28%), 글자와 사이 8.
 * 시안 높이는 50(글자 줄 위아래 1)인데 1 짜리 간격 토큰이 없어 48 이다.
 * 오른쪽이 꺾쇠가 아닌 변형(시안 72 "로그인 방식 · 카카오")이 쓰이면 `trailing` 슬롯을 더한다(C-59).
 */
import Link from 'next/link';
import type { ComponentProps } from 'react';

import { ChevronRightTightSmallIcon } from '@/components/icons/ChevronRightTightSmallIcon';
import { cn } from '@/lib/cn';

type ListCellProps = ComponentProps<typeof Link>;

export function ListCell({ children, className, ...props }: ListCellProps) {
  return (
    <Link
      className={cn(
        'flex items-center gap-8 py-12 typo-body-1-normal-medium text-gray-900 focus-visible:outline-2 focus-visible:outline-gray-900',
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <ChevronRightTightSmallIcon className="h-dimension-16 w-auto shrink-0 text-gray-700/28" />
    </Link>
  );
}
