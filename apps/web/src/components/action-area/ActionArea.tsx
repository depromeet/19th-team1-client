/**
 * ⚠️ 임시 시안 값 — 시안 `Action Area/Action Area` 가 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 화면 아래 버튼 묶음. 안쪽 20(`Margin/Action/Normal`). 버튼은 `Button` 큰 버튼을 children 으로 넣는다.
 * - Strong: 위아래로 쌓기 · 사이 8 — 시안은 주 버튼(Solid) 위, 보조 버튼(Outlined) 아래
 * - Neutral: 나란히 같은 폭 · 사이 12 — 시안은 보조 버튼 왼쪽, 주 버튼 오른쪽
 * 시안 `Safe Area/Bottom` 은 Platform=Web 에서 높이 0 이라 옮기지 않았다. Extra=True 변형은 쓰인 곳이 없다.
 */
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

type ActionAreaVariant = 'strong' | 'neutral';

interface ActionAreaProps extends ComponentProps<'div'> {
  variant: ActionAreaVariant;
}

const VARIANT_CLASS: Record<ActionAreaVariant, string> = {
  strong: 'flex-col gap-8',
  neutral: 'gap-12 *:flex-1',
};

export function ActionArea({ variant, className, ...props }: ActionAreaProps) {
  return (
    <div
      className={cn('flex p-20', VARIANT_CLASS[variant], className)}
      {...props}
    />
  );
}
