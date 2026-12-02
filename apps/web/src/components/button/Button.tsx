/**
 * ⚠️ 임시 시안 값 — 시안 `Button/Button` 이 디자인 시스템에 등록되면 맞춘다(결정 기록 0008).
 * 시안 Wireframe 화면에 쓰인 조합만 옮겼다 — 글자 버튼은 Small · Medium · Large, 아이콘 버튼(Icon Only=True)은 Xsmall · Medium.
 * 시안 속성은 같은 이름의 props 로(C-57): Variant → `variant` · Size → `size` · Icon Only → `icon` 을 주면 아이콘 버튼 · Disable → `disabled`.
 * Color 는 Variant 마다 하나뿐(Solid → Primary, Outlined → Assistive)이라 props 를 만들지 않는다 — 다른 색이 쓰이면 `color` 를 더한다.
 * 누름 상태(`Interaction/*` State=Pressed)는 시안에 버튼 값이 없어 아직 없다.
 */
import type { ComponentProps, ComponentType, ReactNode } from 'react';

import type { IconProps } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/cn';

type ButtonVariant = 'solid' | 'outlined';
type TextButtonSize = 'small' | 'medium' | 'large';
type IconButtonSize = 'xsmall' | 'medium';

interface ButtonBaseProps extends Omit<
  ComponentProps<'button'>,
  'children' | 'aria-label'
> {
  variant: ButtonVariant;
}

interface TextButtonProps extends ButtonBaseProps {
  size: TextButtonSize;
  children: ReactNode;
  icon?: never;
  'aria-label'?: string;
}

interface IconOnlyButtonProps extends ButtonBaseProps {
  size: IconButtonSize;
  icon: ComponentType<IconProps>;
  /** 아이콘만 보여서 화면 낭독기가 읽을 이름 (C-42) */
  'aria-label': string;
  children?: never;
}

type ButtonProps = TextButtonProps | IconOnlyButtonProps;

const BASE_CLASS =
  'inline-flex shrink-0 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900';

// ⚠️ C-56 예외: 시안 `Surface/Brand/Primary`(#0066ff) · 반경 10 · 14 는 토큰 파일(figma-tokens.json)에 없어 시안 값 그대로 쓴다 — 토큰이 생기면 바꾼다
const VARIANT_CLASS: Record<ButtonVariant, string> = {
  // Solid·Primary: 바탕 `Surface/Brand/Primary` · 글자 `Static/White`, Disable=True 는 `Surface/Disable/Primary` · `Foreground/Disable/Primary`
  solid:
    'bg-[#0066ff] text-white disabled:bg-surface-disable-primary disabled:text-foreground-disable-primary',
  // Outlined·Assistive: 테두리 `Line/Neutral/Secondary`(= gray-500 16%) · 글자 `Foreground/Neutral/Primary`(= gray-900). Disable=True 는 시안에 없다
  outlined: 'border border-gray-500/16 text-gray-900',
};

const TEXT_SIZE_CLASS: Record<TextButtonSize, string> = {
  small: 'h-dimension-32 gap-4 rounded-[10px] px-12 typo-caption-1-bold',
  medium: 'h-dimension-40 gap-4 rounded-12 px-16 typo-label-1-normal-bold',
  large: 'h-dimension-48 gap-6 rounded-[14px] px-20 typo-body-2-normal-bold',
};

const ICON_BUTTON_SIZE_CLASS: Record<IconButtonSize, string> = {
  xsmall: 'size-dimension-28 rounded-8',
  medium: 'size-dimension-40 rounded-12',
};

const ICON_SIZE_CLASS: Record<IconButtonSize, string> = {
  xsmall: 'size-dimension-14',
  medium: 'size-dimension-18',
};

export function Button(props: ButtonProps) {
  if (props.icon) {
    const {
      variant,
      size,
      icon: Icon,
      type = 'button',
      className,
      ...rest
    } = props;

    return (
      <button
        type={type}
        className={cn(
          BASE_CLASS,
          VARIANT_CLASS[variant],
          ICON_BUTTON_SIZE_CLASS[size],
          className,
        )}
        {...rest}
      >
        <Icon className={ICON_SIZE_CLASS[size]} />
      </button>
    );
  }

  const { variant, size, type = 'button', className, ...rest } = props;

  return (
    <button
      type={type}
      className={cn(
        BASE_CLASS,
        VARIANT_CLASS[variant],
        TEXT_SIZE_CLASS[size],
        className,
      )}
      {...rest}
    />
  );
}
