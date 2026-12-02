import { PolicyDocumentView } from '@/features/consent/components/PolicyDocumentView';
import { PRIVACY_POLICY_DOCUMENT } from '@/features/consent/documents';
import { BackPageHeader } from '@/features/navigation/components/BackPageHeader';

// 개인정보 처리방침(COMMON-04) — 시안 `COMMON-04 / 개인정보 처리방침`. 마이페이지와 가입 동의가 같이 연다. 글은 시안 와이어프레임 그대로
export default function PrivacyPolicyPage() {
  return (
    <>
      <BackPageHeader>개인정보 처리방침</BackPageHeader>
      <PolicyDocumentView document={PRIVACY_POLICY_DOCUMENT} />
    </>
  );
}
