'use client';

/**
 * 마이페이지 "로그아웃" 줄 — 누르면 시안 `COMMON-04 / 로그아웃 확인` 창이 열린다.
 * 줄 모양은 공용 `ListCell` 과 같다. `ListCell` 이 링크만 받아서, 버튼 변형이 생기면 그것으로 바꾼다.
 * [로그아웃]은 지금 창만 닫는다 — 로그아웃 API 와 로그인 화면 이동 · "로그아웃했어요." 토스트(시안 109)는 API 작업에서 붙인다.
 */
import { useState } from 'react';

import { Dialog } from '@/components/dialog/Dialog';
import { ChevronRightTightSmallIcon } from '@/components/icons/ChevronRightTightSmallIcon';
import { TextButton } from '@/components/text-button/TextButton';

export function LogoutMenuItem() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex w-full items-center gap-8 py-12 text-left typo-body-1-normal-medium text-gray-900 focus-visible:outline-2 focus-visible:outline-gray-900"
      >
        <span className="min-w-0 flex-1">로그아웃</span>
        <ChevronRightTightSmallIcon className="h-dimension-16 w-auto shrink-0 text-gray-700/28" />
      </button>
      <Dialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="로그아웃할까요?"
        description="다시 로그인하면 저장한 정보와 대화를 그대로 볼 수 있어요."
        actions={
          <>
            <TextButton color="assistive" onClick={() => setIsOpen(false)}>
              취소
            </TextButton>
            <TextButton color="primary" onClick={() => setIsOpen(false)}>
              로그아웃
            </TextButton>
          </>
        }
      />
    </>
  );
}
