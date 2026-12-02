/**
 * 마이페이지 메뉴 — 시안 `COMMON-04 / 마이페이지` 의 두 묶음 · 순서 · 이름 그대로, 줄은 공용 `ListCell`.
 * 갈 화면이 있는 것만 잇는다. 고객센터 · 문의(갈 곳 미정) · 로그아웃(확인 창 · 동작은 마이페이지 화면 작업)은 그때 더한다.
 * ⚠️ 임시 시안 값: 흰 카드 · 모서리 12 · 좌우 16 · 위아래 12 · 줄 사이 4 · 카드 사이 12 · 화면 좌우 20(사진 측정, 카드 색은 시안에 변수 없음).
 */
import { ListCell } from '@/components/list-cell/ListCell';
import { ROUTES } from '@/lib/routes';

interface MenuItem {
  href: string;
  label: string;
}

interface MenuGroup {
  name: string;
  items: MenuItem[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    name: 'account',
    items: [
      { href: ROUTES.mypageAccount, label: '계정 정보' },
      { href: ROUTES.mypagePrivacy, label: '개인정보 및 데이터 관리' },
      { href: ROUTES.terms, label: '서비스 이용약관' },
      { href: ROUTES.privacyPolicy, label: '개인정보 처리방침' },
    ],
  },
  {
    name: 'session',
    items: [{ href: ROUTES.mypageWithdraw, label: '회원탈퇴' }],
  },
];

export function MypageMenu() {
  return (
    <div className="flex flex-col gap-12 px-20">
      {MENU_GROUPS.map((group) => (
        <ul
          key={group.name}
          className="flex flex-col gap-4 rounded-12 bg-white px-16 py-12"
        >
          {group.items.map((item) => (
            <li key={item.href}>
              <ListCell href={item.href}>{item.label}</ListCell>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
