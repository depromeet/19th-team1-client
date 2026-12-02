/**
 * 마이페이지 메뉴 — 시안 `COMMON-04 / 마이페이지` 의 두 묶음 · 순서 · 이름 그대로, 줄은 공용 `ListCell`.
 * "고객센터 · 문의"는 갈 곳(시안 메뉴트리 "외부 링크")의 주소가 정해지면 더한다.
 * ⚠️ 임시 시안 값: 흰 카드 · 모서리 12 · 좌우 16 · 위아래 12 · 줄 사이 4 · 카드 사이 12 · 화면 좌우 20(카드 색은 시안에 변수 없음).
 */
import { ListCell } from '@/components/list-cell/ListCell';
import { LogoutMenuItem } from '@/features/mypage/components/LogoutMenuItem';
import { ROUTES } from '@/lib/routes';

const ACCOUNT_MENU = [
  { href: ROUTES.mypageAccount, label: '계정 정보' },
  { href: ROUTES.mypagePrivacy, label: '개인정보 및 데이터 관리' },
  { href: ROUTES.terms, label: '서비스 이용약관' },
  { href: ROUTES.privacyPolicy, label: '개인정보 처리방침' },
] as const;

const CARD_CLASS = 'flex flex-col gap-4 rounded-12 bg-white px-16 py-12';

export function MypageMenu() {
  return (
    <div className="flex flex-col gap-12 px-20">
      <ul className={CARD_CLASS}>
        {ACCOUNT_MENU.map((item) => (
          <li key={item.href}>
            <ListCell href={item.href}>{item.label}</ListCell>
          </li>
        ))}
      </ul>
      <ul className={CARD_CLASS}>
        <li>
          <LogoutMenuItem />
        </li>
        <li>
          <ListCell href={ROUTES.mypageWithdraw}>회원탈퇴</ListCell>
        </li>
      </ul>
    </div>
  );
}
