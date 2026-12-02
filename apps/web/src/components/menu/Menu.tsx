/**
 * ⚠️ 임시 시안 값 — 시안 `Menu/Menu`(채팅 ⋯ 메뉴, 화면 2225:7713)가 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 모서리 16 · 바탕 `Surface/Elevated/Primary`(= white) · 테두리 `Line/Neutral/Secondary Opaque`(= gray-100) · 안쪽 위아래 8 · 좌우 20 · 사이 8.
 * 시안 그림자는 효과 스타일 이름이 없어 옮기지 않았다. 폭 · 위치 · 열고 닫기는 쓰는 쪽이 정한다 — 이 컴포넌트는 판만 그린다.
 * 안에는 화면 내용(채팅 한도 등)과 `MenuItem` 을 children 으로 넣는다.
 */
import type { ComponentProps } from 'react';

import { cn } from '@/lib/cn';

type MenuProps = ComponentProps<'div'>;

export function Menu({ className, ...props }: MenuProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-8 rounded-16 border border-gray-100 bg-white px-20 py-8',
        className,
      )}
      {...props}
    />
  );
}
