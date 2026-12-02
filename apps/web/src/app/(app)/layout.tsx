// 서비스 화면은 모바일 폭 한 칸으로 가운데에 둔다 — 시안이 모바일(393)뿐이라 넓은 화면은 양옆을 회색으로 비운다.
// ⚠️ 임시 — 칸 최대 폭(max-w-md = 448)과 양옆 색(gray-100)은 시안에 없는 값이라 디자인에 물어 바꾼다.
// 개발용 화면(/design-system)은 이 그룹 밖이라 넓게 그대로 쓴다.
export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="min-h-dvh bg-gray-100">
      <div className="mx-auto min-h-dvh max-w-md bg-white">{children}</div>
    </div>
  );
}
