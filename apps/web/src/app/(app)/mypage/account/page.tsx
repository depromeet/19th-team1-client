import { BackPageHeader } from '@/features/navigation/components/BackPageHeader';

// 계정 정보(COMMON-04 · 논의) — 시안 `COMMON-04 / 계정 정보`, 회색 바탕. 내용은 회원 조회 API 가 생기면 채운다
export default function MypageAccountPage() {
  return (
    <div className="min-h-dvh bg-gray-0">
      <BackPageHeader>계정 정보</BackPageHeader>
    </div>
  );
}
