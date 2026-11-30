/**
 * ⚠️ 예시 — 시안의 입력 칸이 나오면 지운다(이슈 #8). 서비스 화면에서 가져다 쓰지 않는다.
 * 크기 · 색 값은 시안이 아니라 지금 토큰에서 임시로 고른 것이다. 오류 색은 시안의 Status 토큰(negative)을 쓴다.
 * 보여 주려는 것은 구조 — `<label>` 연결, 오류를 aria-invalid · aria-describedby 로 알리기(C-43), 토큰 클래스만 쓰기.
 */
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

interface ExampleTextFieldProps extends Omit<ComponentProps<'input'>, 'id'> {
  /** label 과 오류 문구를 잇는 데 쓴다 — 화면에서 하나뿐이어야 한다 */
  id: string;
  label: string;
  errorMessage?: string;
}

export function ExampleTextField({
  id,
  label,
  errorMessage,
  className,
  ...props
}: ExampleTextFieldProps) {
  const errorId = `${id}-error`;
  const hasError = errorMessage !== undefined;

  return (
    <div className="flex flex-col gap-6">
      <label htmlFor={id} className="typo-label-1-normal-bold text-gray-900">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className={cn(
          'h-dimension-48 rounded-12 border border-gray-200 bg-white px-16 typo-body-1-normal-regular text-gray-900',
          'placeholder:text-gray-400',
          'disabled:bg-surface-disable-primary disabled:text-foreground-disable-primary',
          // 포커스 표시 — 기본은 테두리색, 오류는 오류 포커스 링. outline-none 과 링을 같이 걸면 링이 사라져 상태별로 나눈다
          hasError
            ? 'border-line-negative-strong focus-visible:outline-4 focus-visible:outline-line-negative-focus'
            : 'focus-visible:border-gray-900 focus-visible:outline-none',
          className,
        )}
        {...props}
      />
      {hasError && (
        <p
          id={errorId}
          className="typo-caption-1-regular text-foreground-negative-strong"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}
