// 채팅 화면 문구 — 시안 Wireframe 12/2 18:37 스냅숏(`CHAT-*` 화면) 글자 그대로. 시안이 문구의 정본이다 (AGENTS.md)
export const CHAT_COPY = {
  /** 앞에 "<닉네임>님 " 이 붙는다 */
  greeting: '어서 오세요. 어떤 정보를 꺼내드릴까요?',
  noSavedItems: '꺼내볼 정보가 아직 없네요.\n첫 번째 관심사를 담아볼까요?',
  addFirstLink: '첫 링크 담기',
  placeholder: '하려는 일이나 기억나는 단서를 적어 주세요',
  questionTooLong: '최대 500자까지 입력할 수 있어요',
  answerLoading: '모아둔 정보를 살펴보고 있어요.',
  answerFailed: '답변을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
  limitExceeded: '오늘은 더 물어볼 수 없어요. 내일 다시 와주세요.',
  retry: '다시 시도하기',
  relatedLabel: '관련자료',
  memoBadge: '메모',
  deletedItem: '삭제된 정보예요.',
  processingNotice: '방금 담은 정보는 정리가 끝나면 꺼내볼 수 있어요.',
  dailyLimitTitle: '하루 질문 한도',
  dailyLimitDescription: '질문 한도는 매일 초기화돼요.',
  startNewChat: '새 대화 시작하기',
  newChatConfirmTitle: '새 대화를 시작할까요?',
  newChatConfirmDescription: '지금까지 나눈 대화는 다시 볼 수 없어요.',
  cancel: '취소',
  // 외부 AI 전송 동의를 철회한 상태 — 시안 COMMON-03 / 동의 철회 상태 · 챗봇(2381:37968 · 2439:8417), 안내 창(2439:7974)
  consentWithdrawnNotice:
    '외부 AI 전송 동의를 철회해서 지금은 질문할 수 없어요. 나눈 대화는 그대로 볼 수 있어요.',
  consentWithdrawnPlaceholder: '동의하면 물어볼 수 있어요',
  consentRequiredTitle: '외부 AI 전송 동의가 필요해요.',
  reagree: '다시 동의하기',
  // ⚠️ 시안에 없는 문구 — 화면 낭독기 이름(보이지 않음)과, 실패 안내가 시안에 없는 곳(대화 불러오기 · 새 대화 · 결과 모름)에 쓴 앞 문구 일부
  moreLabel: '더보기',
  sendLabel: '보내기',
  tryAgainLater: '잠시 후 다시 시도해 주세요.',
} as const;
