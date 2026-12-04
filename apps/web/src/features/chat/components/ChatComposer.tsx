'use client';

/**
 * 질문 입력창 — 시안 `Chat/Composer`: 안쪽 16/20 · 보내기 `Button` Solid · Xsmall · `sendFill`.
 * - 짧은 글은 한 줄 칸(`Textinput/Textfield` Large, 시안 2381:37190), 보내기는 칸 오른쪽
 * - 한 줄 칸을 넘치면 여러 줄 칸(`Textinput/Textarea` Large, 시안 2381:37583)으로 바꾸고, 보내기는 아래 줄 오른쪽. 글을 다 지우거나 보내면 한 줄 칸으로 돌아온다
 * - 여러 줄 칸은 시안이 보여 주는 4줄(88)까지 늘고, 더 길면 칸 안에서 스크롤한다
 * 500자까지 입력되고, 다 차면 입력창 위에 안내 배지(Content Badge Medium · Accent)를 띄운다 (시안 2381:37583, PRD 4-4 제약).
 * 꺼진 동안(답변을 기다림 · 저장물 0개 · 외부 AI 전송 동의 철회)은 입력과 보내기를 모두 막는다. 칸 안 문구는 부모가 상태에 맞춰 넘긴다. 빈 입력에서도 보내기는 켜져 있다(시안) — 눌러도 보내지 않는다.
 * Enter 는 보내고, 여러 줄 칸에서 Shift+Enter 는 줄을 바꾼다.
 */
import {
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  useRef,
  useState,
} from 'react';

import { Button } from '@/components/button/Button';
import { ContentBadge } from '@/components/content-badge/ContentBadge';
import { CircleExclamationFillIcon } from '@/components/icons/CircleExclamationFillIcon';
import { SendFillIcon } from '@/components/icons/SendFillIcon';
import { Textarea } from '@/components/textarea/Textarea';
import { Textfield } from '@/components/textfield/Textfield';
import { CHAT_COPY } from '@/features/chat/chat-copy';
import { isSendableQuestion, MAX_QUESTION_LENGTH } from '@/features/chat/utils';

/** 여러 줄 칸의 최대 높이 — 시안 2381:37583 글 칸 4줄(22 × 4) */
const MULTILINE_MAX_HEIGHT = 88;

interface ChatComposerProps {
  disabled: boolean;
  /** 칸 안 문구 — 화면 낭독기가 읽는 칸 이름도 같다 */
  placeholder: string;
  onSend: (question: string) => void;
}

/** 글 높이만큼 늘리되 최대 높이에서 멈춘다 */
function fitHeight(textarea: HTMLTextAreaElement) {
  textarea.style.height = 'auto';
  textarea.style.height = `${Math.min(textarea.scrollHeight, MULTILINE_MAX_HEIGHT)}px`;
}

export function ChatComposer({
  disabled,
  placeholder,
  onSend,
}: ChatComposerProps) {
  const [value, setValue] = useState('');
  const [isMultiline, setIsMultiline] = useState(false);
  // 칸을 바꿀 때만 새 칸에 포커스를 옮긴다 — 처음 그릴 때 포커스를 잡으면 휴대폰 키보드가 뜬다
  const isSwitchingRef = useRef(false);

  const isFull = value.length >= MAX_QUESTION_LENGTH;
  const canSubmit = !disabled && isSendableQuestion(value);

  const switchTo = (multiline: boolean) => {
    isSwitchingRef.current = true;
    setIsMultiline(multiline);
  };

  // 바뀐 칸이 붙으면 쓰던 자리(글 끝)에서 이어 쓰게 한다
  const focusSwitchedField = (
    field: HTMLInputElement | HTMLTextAreaElement | null,
  ) => {
    if (field === null || !isSwitchingRef.current) return;
    isSwitchingRef.current = false;
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    if (field instanceof HTMLTextAreaElement) fitHeight(field);
  };

  const submit = () => {
    if (!canSubmit) return;
    // 앞뒤 공백은 보내기 훅(useSendQuestion)이 뺀다
    onSend(value);
    setValue('');
    setIsMultiline(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  const handleLineChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
    if (event.target.scrollWidth > event.target.clientWidth) switchTo(true);
  };

  const handleAreaChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
    if (event.target.value === '') switchTo(false);
    else fitHeight(event.target);
  };

  // 한글 조합 중의 Enter 는 글자를 확정하는 키라 보내지 않는다
  const handleLineKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && event.nativeEvent.isComposing)
      event.preventDefault();
  };

  const handleAreaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key !== 'Enter' ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return;
    event.preventDefault();
    submit();
  };

  const sendButton = (
    <Button
      type="submit"
      variant="solid"
      size="xsmall"
      icon={SendFillIcon}
      aria-label={CHAT_COPY.sendLabel}
      disabled={disabled}
    />
  );

  const fieldProps = {
    'aria-label': placeholder,
    placeholder,
    value,
    maxLength: MAX_QUESTION_LENGTH,
    disabled,
    className: 'w-full',
    trailing: sendButton,
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col items-center gap-12 bg-white px-20 py-16"
    >
      <div aria-live="polite" className="empty:hidden">
        {isFull && (
          <ContentBadge
            variant="solid"
            color="accent"
            size="medium"
            leading={
              <CircleExclamationFillIcon className="size-dimension-14" />
            }
          >
            {CHAT_COPY.questionTooLong}
          </ContentBadge>
        )}
      </div>
      {isMultiline ? (
        <Textarea
          {...fieldProps}
          ref={focusSwitchedField}
          rows={1}
          onChange={handleAreaChange}
          onKeyDown={handleAreaKeyDown}
        />
      ) : (
        <Textfield
          {...fieldProps}
          ref={focusSwitchedField}
          onChange={handleLineChange}
          onKeyDown={handleLineKeyDown}
        />
      )}
    </form>
  );
}
