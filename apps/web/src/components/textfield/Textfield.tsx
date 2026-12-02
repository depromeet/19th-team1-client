/**
 * ⚠️ 임시 시안 값 — 시안 `Textinput/Textfield` 가 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 시안 Size=Large: 최소 높이 48 · 안쪽 8 · 모서리 14 · 테두리 `Status/Border`(= gray-500 16%) · 글자 `Body 2/Normal - Regular`.
 * 안내 글자는 `Foreground/Neutral/Tertiary`(= gray-700 61%). 입력한 글자 색은 시안에 없어(Active=False 만 있음) gray-900 으로 둔다.
 * 오른쪽 칸(채팅 보내기 버튼 · "저장하기" 버튼)은 `trailing` 슬롯으로 받는다(C-59) — 시안의 Trailing Button=True/False 두 변형이 여기서 갈린다.
 * 시안 바탕(`Effect/Transparent/Primary` + 흐림)은 흐림 값이 토큰에 없어 옮기지 않았다. Focus · Status · Disable 변형은 시안에 쓰인 곳이 없다.
 */
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface TextfieldProps extends Omit<ComponentProps<'input'>, 'aria-label'> {
  /** 보이는 라벨이 없어 화면 낭독기가 읽을 이름 (C-43) */
  'aria-label': string;
  /** 오른쪽 칸 — 시안은 `Button` 아이콘 버튼(xsmall) 이나 작은 글자 버튼(small) */
  trailing?: ReactNode;
}

export function Textfield({
  trailing,
  className,
  type = 'text',
  ...props
}: TextfieldProps) {
  return (
    // ⚠️ C-56 예외: 모서리 14 는 토큰 파일에 없어 시안 값 그대로 쓴다
    <div
      className={cn(
        // 한 줄 입력이라 시안 최소 높이 48 을 높이로 — 최소 높이용 토큰 유틸리티(min-h-dimension-*)는 없다
        'flex h-dimension-48 items-center gap-4 rounded-[14px] border border-gray-500/16 p-8 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gray-900',
        className,
      )}
    >
      <input
        type={type}
        className="min-w-0 flex-1 bg-transparent px-8 typo-body-2-normal-regular text-gray-900 outline-none placeholder:text-gray-700/61"
        {...props}
      />
      {trailing}
    </div>
  );
}
