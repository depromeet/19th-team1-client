/**
 * ⚠️ 임시 시안 값 — 시안 `Settings/GNB` 가 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 높이 56 · 좌우 8 · 뒤로 가기 40×40(꺾쇠 24) · 제목 `Body 1 Normal/Bold` · `Foreground/Neutral/Primary`(= gray-900).
 * 시안 제목 칸은 왼쪽에 붙은 고정 폭(255)이지만, 사진(Wireframe 72)처럼 가운데에 오게 오른쪽에 뒤로 가기와 같은 폭을 비운다.
 * 뒤로 가기 동작은 쓰는 쪽이 넘긴다 — 이 컴포넌트는 라우터를 모른다.
 */
import type { ReactNode } from 'react';

import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon';
import { cn } from '@/lib/cn';

interface PageHeaderProps {
  /** 제목 (C-59) */
  children: ReactNode;
  onBack: () => void;
  /** 밖에서 자리를 잡을 때만 (C-60) */
  className?: string;
}

export function PageHeader({ children, onBack, className }: PageHeaderProps) {
  return (
    <header
      className={cn('flex h-56 items-center px-8 text-gray-900', className)}
    >
      <button
        type="button"
        aria-label="뒤로 가기"
        onClick={onBack}
        className="flex size-dimension-40 shrink-0 items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gray-900"
      >
        <ChevronLeftIcon className="size-dimension-24" />
      </button>
      <h1 className="min-w-0 flex-1 truncate text-center typo-body-1-normal-bold">
        {children}
      </h1>
      <span aria-hidden="true" className="size-dimension-40 shrink-0" />
    </header>
  );
}
