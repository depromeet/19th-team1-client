/**
 * ⚠️ 임시 시안 값 — 시안 `Control/Checkbox` 가 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 시안 Size=Medium · Tight=True · Bold=False: 위아래 14 · 상자와 글자 사이 10 · 글자 `Body 1 Reading/Regular` gray-900.
 * 상자 18 · 모서리 5 · 테두리 1.5 — 꺼짐 `Line/Neutral/Primary`(= gray-500 22%), 켜짐 `Surface/Brand/Primary` 칠하고 흰 `checkThick` 16.
 * 켬 · 끔은 네이티브 체크박스(`checked` · `onChange`)를 그대로 받는다(C-58 · C-62). Disable · Bold 변형은 시안에 쓰인 곳이 없다.
 */
import type { ComponentProps } from 'react';

import { CheckThickIcon } from '@/components/icons/CheckThickIcon';
import { cn } from '@/lib/cn';

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'>;

export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <label className={cn('flex items-start gap-10 py-14', className)}>
      <span className="relative flex h-dimension-24 shrink-0 items-center">
        {/* ⚠️ C-56 예외: 모서리 5 · 테두리 1.5 · 켜짐 파랑(#0066ff)은 토큰 파일에 없어 시안 값 그대로 쓴다 */}
        <input
          type="checkbox"
          className="peer size-dimension-18 appearance-none rounded-[5px] border-[1.5px] border-gray-500/22 checked:border-[#0066ff] checked:bg-[#0066ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          {...props}
        />
        <CheckThickIcon className="pointer-events-none absolute left-1/2 hidden size-dimension-16 -translate-x-1/2 text-white peer-checked:block" />
      </span>
      <span className="typo-body-1-reading-regular text-gray-900">
        {children}
      </span>
    </label>
  );
}
