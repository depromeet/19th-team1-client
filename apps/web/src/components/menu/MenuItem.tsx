/**
 * ⚠️ 임시 시안 값 — 시안 `Menu/Resource/Item/Cell` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 시안 Variant=Normal · Vertical Padding=8px: 안은 `List Cell` Vertical Padding=Small · Vertical Align=Top — 위아래 8 · 글자 `Body 2/Normal - Medium` gray-900.
 * 누르면 일을 하는 칸이라 `<button>` 이다(시안 "새 대화 시작하기").
 * Disable=True(답변 만드는 중)는 `disabled` 로 — 내용 투명도 `Opacity/43`. Active · Caption 변형은 쓰인 곳이 없다.
 */
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

type MenuItemProps = ComponentProps<'button'>;

export function MenuItem({
  type = 'button',
  className,
  ...props
}: MenuItemProps) {
  return (
    <button
      type={type}
      className={cn(
        'w-full py-8 text-left typo-body-2-normal-medium text-gray-900 focus-visible:outline-2 focus-visible:outline-gray-900 disabled:opacity-43',
        className,
      )}
      {...props}
    />
  );
}
