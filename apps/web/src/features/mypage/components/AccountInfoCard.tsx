/**
 * 계정 정보 카드 — 시안 `COMMON-04 / 계정 정보` · `(이메일 없음)`. 로그인 방식은 카카오뿐이라 고정 글자,
 * 이메일 · 가입일은 `account` 로 받는다(지금은 시안 자리 값, 회원 조회 API 가 생기면 받은 값).
 * 카카오가 이메일을 주지 않은 회원은 "제공된 이메일 없음"(시안 #37383c 28% → gray-700/28, COMMON-04).
 * ⚠️ 임시: 줄은 시안 `Settings/Info Row`(높이 52 · 위아래 14 · 양끝 정렬, 이름 `Foreground/Neutral/Tertiary`)를 옮긴 것 —
 * 공용 부품이 생기면 바꾼다. 카드는 흰 바탕 · 모서리 12 · 좌우 16 · 위아래 12(색은 시안에 변수 없음).
 */
import type { ReactNode } from 'react';

interface AccountInfo {
  email: string | null;
  joinedAt: string;
}

interface AccountInfoCardProps {
  account: AccountInfo;
}

const NO_EMAIL = <span className="text-gray-700/28">제공된 이메일 없음</span>;

export function AccountInfoCard({ account }: AccountInfoCardProps) {
  const rows: { label: string; value: ReactNode }[] = [
    { label: '로그인 방식', value: '카카오' },
    { label: '카카오 계정', value: account.email ?? NO_EMAIL },
    { label: '가입일', value: account.joinedAt },
  ];

  return (
    <dl className="mx-20 rounded-12 bg-white px-16 py-12">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between gap-8 py-14 typo-body-1-normal-medium"
        >
          <dt className="text-gray-700/61">{row.label}</dt>
          <dd className="text-gray-900">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
