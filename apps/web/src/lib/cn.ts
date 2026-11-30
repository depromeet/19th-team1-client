import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const isDimension = (value: string) => /^dimension-\d+$/.test(value);

/**
 * 디자인 토큰(`src/styles/tokens/tokens.css`)의 이름을 tailwind-merge 에 알린다.
 * 알리지 않으면 `rounded-12` + `rounded-full` 처럼 같은 속성의 토큰 클래스가 둘 다 남는다.
 */
const twMerge = extendTailwindMerge<'typo'>({
  extend: {
    theme: {
      spacing: [(value: string) => /^\d+_\d+$/.test(value)],
      radius: [(value: string) => /^\d+$/.test(value)],
      shadow: [(value: string) => /^(normal|spread)-/.test(value)],
      'drop-shadow': ['xsmall', 'small', 'medium', 'large', 'xlarge'],
    },
    classGroups: {
      typo: [{ typo: [(value: string) => value.length > 0] }],
      size: [{ size: [isDimension] }],
      w: [{ w: [isDimension] }],
      h: [{ h: [isDimension] }],
    },
  },
});

/** 조건부 클래스를 합치고, 겹치는 Tailwind 클래스는 뒤의 것만 남긴다 (`px-2` + `px-4` → `px-4`) */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
