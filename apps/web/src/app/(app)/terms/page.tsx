import { PolicyDocumentView } from '@/features/consent/components/PolicyDocumentView';
import { TERMS_DOCUMENT } from '@/features/consent/documents';
import { BackPageHeader } from '@/features/navigation/components/BackPageHeader';

// 서비스 이용약관(COMMON-04) — 시안 `COMMON-04 / 서비스 이용약관`. 마이페이지와 가입 동의가 같이 연다. 글은 시안 와이어프레임 그대로
export default function TermsPage() {
  return (
    <>
      <BackPageHeader>서비스 이용약관</BackPageHeader>
      <PolicyDocumentView document={TERMS_DOCUMENT} />
    </>
  );
}
