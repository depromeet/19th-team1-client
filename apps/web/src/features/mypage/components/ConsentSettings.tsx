'use client';

/**
 * 개인정보 및 데이터 관리 — 시안 `COMMON-03 / 개인정보 및 데이터 관리 (동의함)` · `(철회함)` 과 `동의 철회 확인` · `다시 동의 확인` 창.
 * 지금은 동의 상태를 이 화면 안에서만 바꾼다 — 동의 API 가 생기면 처음 상태를 받아오고, 창의 [철회하기] · [동의하기]가 API 를 부른다.
 * ⚠️ 임시: 시안 창은 설명이 점 목록 · 제목과 사이 12 인데 공용 `Dialog` 는 설명 한 칸 · 사이 6 이라,
 * 설명 칸 안에서 점 줄을 그리고 위 6 을 더 띄운다(점 위치 · 줄 사이 8 은 시안 사진에서 잰 값). `Dialog` 에 목록 칸이 생기면 옮긴다.
 * 자리 글자가 든 문장("…[업체 정책]에 따라…" · "…업체명으로…")도 시안 그대로 — 보내는 곳(OQ-25)이 정해지면 바꾼다.
 * "멈췄던 정리는 다시 시작돼요"는 시안 노트 "[결정 필요] PRD에 없음"이지만 문구 정본인 시안대로 둔다.
 * 철회 창 "취소"가 빨강(Negative)인 것은 시안 그대로(의도인지 디자인 확인 중). 철회함일 때 시안 상단 제목("외부 AI 전송 동의")은 PRD 와 달라 바꾸지 않았다.
 */
import { useState } from 'react';

import { Dialog } from '@/components/dialog/Dialog';
import { ChevronRightTightSmallIcon } from '@/components/icons/ChevronRightTightSmallIcon';
import { TextButton } from '@/components/text-button/TextButton';
import {
  ConsentCard,
  type ConsentStatus,
} from '@/features/mypage/components/ConsentCard';

interface ConsentAction {
  label: string;
  description: string;
  dialogTitle: string;
  dialogDescription: readonly string[];
  cancelColor: 'negative' | 'assistive';
  confirmLabel: string;
  nextStatus: ConsentStatus;
}

const ACTION: Record<ConsentStatus, ConsentAction> = {
  agreed: {
    label: '동의 철회하기',
    description:
      '철회는 탈퇴가 아니에요. 계정과 저장물, 대화는 그대로 남고 다시 동의하면 바로 쓸 수 있어요.',
    dialogTitle: '외부 AI 전송 동의를 철회할까요?',
    dialogDescription: [
      '철회하면 새 링크 저장과 챗봇 질문을 쓸 수 없어요. 담아둔 정보와 대화는 그대로 볼 수 있어요. 다시 동의하면 바로 이전처럼 쓸 수 있어요.',
      '철회는 앞으로 보내는 정보에만 적용돼요. 이미 보낸 정보는 [업체 정책]에 따라 처리돼요.',
      '철회는 탈퇴가 아니에요. 데이터를 지우려면 회원 탈퇴를 이용해 주세요.',
    ],
    cancelColor: 'negative',
    confirmLabel: '철회하기',
    nextStatus: 'withdrawn',
  },
  withdrawn: {
    label: '다시 동의하기',
    description:
      '지금은 외부 AI 전송이 멈춰 있어요. 계정과 저장물, 대화는 그대로 남아 있어요.',
    dialogTitle: '외부 AI 전송에 다시 동의할까요?',
    dialogDescription: [
      '담아둔 정보를 정리하고 챗봇 답변을 만들 때 업체명으로 링크 내용, 메모, 질문을 보내요.',
      '동의하면 링크 저장, 챗봇을 바로 다시 쓸 수 있어요. 멈췄던 정리는 다시 시작돼요.',
    ],
    cancelColor: 'assistive',
    confirmLabel: '동의하기',
    nextStatus: 'agreed',
  },
};

export function ConsentSettings() {
  const [status, setStatus] = useState<ConsentStatus>('agreed');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const action = ACTION[status];

  const handleConfirm = () => {
    setStatus(action.nextStatus);
    setIsDialogOpen(false);
  };

  return (
    <div className="flex flex-col gap-12 px-20 py-8">
      <ConsentCard status={status} />
      <button
        type="button"
        onClick={() => setIsDialogOpen(true)}
        className="flex w-full items-center gap-8 rounded-12 bg-white p-16 text-left focus-visible:outline-2 focus-visible:outline-gray-900"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-4">
          <span className="typo-body-1-normal-medium text-gray-900">
            {action.label}
          </span>
          <span className="typo-label-2-medium text-foreground-inactive-primary">
            {action.description}
          </span>
        </span>
        <ChevronRightTightSmallIcon className="h-dimension-16 w-auto shrink-0 text-gray-700/28" />
      </button>
      <Dialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title={action.dialogTitle}
        description={
          <span className="flex flex-col gap-8 pt-6">
            {action.dialogDescription.map((line) => (
              <span key={line} className="flex gap-10">
                <span aria-hidden="true" className="w-dimension-12 text-center">
                  •
                </span>
                <span className="min-w-0 flex-1">{line}</span>
              </span>
            ))}
          </span>
        }
        actions={
          <>
            <TextButton
              color={action.cancelColor}
              onClick={() => setIsDialogOpen(false)}
            >
              취소
            </TextButton>
            <TextButton color="primary" onClick={handleConfirm}>
              {action.confirmLabel}
            </TextButton>
          </>
        }
      />
    </div>
  );
}
