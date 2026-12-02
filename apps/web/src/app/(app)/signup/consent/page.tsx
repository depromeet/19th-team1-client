import { SignupConsentForm } from '@/features/consent/components/SignupConsentForm';
import { BackPageHeader } from '@/features/navigation/components/BackPageHeader';

// 가입 동의(COMMON-03, "가입할 때 한 번 필수 동의로 받는다" · 논의) — 시안 `COMMON-03 / 가입 동의`, 흰 바탕.
// 첫 로그인 뒤 이 화면으로 보내는 것과 뒤로 가기가 갈 곳(시안 노트 "[결정 필요]")은 로그인 작업(#11)과 맞춘다
export default function SignupConsentPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <BackPageHeader>약관 동의</BackPageHeader>
      <SignupConsentForm />
    </div>
  );
}
