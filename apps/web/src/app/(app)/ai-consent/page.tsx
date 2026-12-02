import { PolicyDocumentView } from '@/features/consent/components/PolicyDocumentView';
import { AI_CONSENT_DOCUMENT } from '@/features/consent/documents';
import { BackPageHeader } from '@/features/navigation/components/BackPageHeader';

// 외부 AI 전송 동의 전문(COMMON-03) — 시안 `COMMON-03 / 외부 AI 처리 동의 전문`. 개인정보 및 데이터 관리와 가입 동의가 연다.
// 글은 시안 와이어프레임 그대로 — 받는 곳 · 보관(OQ-25 · OQ-36)이 정해지면 `documents.ts` 를 바꾼다
export default function AiConsentPage() {
  return (
    <>
      <BackPageHeader>외부 AI 전송 동의</BackPageHeader>
      <PolicyDocumentView document={AI_CONSENT_DOCUMENT} />
    </>
  );
}
