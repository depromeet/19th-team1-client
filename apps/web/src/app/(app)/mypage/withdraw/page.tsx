import { WithdrawForm } from '@/features/mypage/components/WithdrawForm';
import { BackPageHeader } from '@/features/navigation/components/BackPageHeader';

// 회원탈퇴(COMMON-04 · 논의) — 시안 `COMMON-04 / 회원 탈퇴 · 사유` → 확인, 흰 바탕. 완료 · 실패는 탈퇴 API 작업에서
export default function MypageWithdrawPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <BackPageHeader>회원탈퇴</BackPageHeader>
      <WithdrawForm />
    </div>
  );
}
