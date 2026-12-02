import type { ReactNode } from 'react';

export interface IconProps {
  /** 크기는 `size-dimension-*` 로 준다. 안 주면 시안 크기(viewBox) 그대로 */
  className?: string;
}

interface SvgIconProps extends IconProps {
  viewBox: string;
  children: ReactNode;
}

/**
 * ⚠️ 임시 시안 값 — `icons/` 의 아이콘은 전부 Wireframe 시안의 SVG 를 옮긴 것이다. 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 아이콘 바탕 — 글자색(`currentColor`)으로 칠하고, 화면 낭독기에는 숨긴다.
 * 뜻이 있는 아이콘은 감싼 버튼 · 링크가 이름(`aria-label` · 글자)을 갖는다.
 */
export function SvgIcon({ viewBox, className, children }: SvgIconProps) {
  const [, , width, height] = viewBox.split(' ');

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={viewBox}
      width={width}
      height={height}
      fill="currentColor"
      className={className}
    >
      {children}
    </svg>
  );
}
