'use client';

/**
 * 로그인 화면 — 시안 Wireframe 78번(COMMON-01), 임시 시안을 따른다(12/1 결정).
 * 메인카피 · 로고 자리는 시안 글자 · 빈칸 그대로 둔다(서비스명 · 로고가 정해지면 바꾼다).
 * 색 · 크기 중 시안 변수 값을 아직 받지 못한 것은 가까운 토큰으로 임시로 둔다 — 아래 `시안 값 받기 전` 주석.
 */
import { useSearchParams } from 'next/navigation';

import {
  LOGIN_ERROR_MESSAGES,
  LOGIN_NOTICE_MESSAGES,
  toKakaoLoginPath,
  toLoginErrorCode,
  toLoginNotice,
} from '@/features/auth/utils';
import { clearAccessToken } from '@/lib/api/access-token';
import { toSafeNextPath } from '@/lib/api/session-routes';

export function LoginPanel() {
  const searchParams = useSearchParams();
  const notice = toLoginNotice(searchParams.get('notice'));
  const errorCode = toLoginErrorCode(searchParams.get('error'));
  const kakaoLoginPath = toKakaoLoginPath(
    toSafeNextPath(searchParams.get('next')),
  );

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <section className="flex flex-1 flex-col items-center justify-center gap-32">
        {/* 로고 자리. 시안은 120px — 맞는 크기 토큰이 없어 시안 값 받기 전 가장 큰 간격 토큰(80)으로 둔다 */}
        <div aria-hidden className="size-80 rounded-24 bg-gray-0" />
        <h1 className="typo-title-3-bold text-gray-900">서비스 메인카피</h1>
      </section>

      <div className="flex flex-col gap-14 px-20 pt-12 pb-48">
        {notice !== null && (
          <LoginToast message={LOGIN_NOTICE_MESSAGES[notice]} />
        )}
        {errorCode !== null && (
          <p
            role="alert"
            className="text-center typo-body-2-normal-medium text-foreground-negative-primary"
          >
            {LOGIN_ERROR_MESSAGES[errorCode]}
          </p>
        )}
        {/* 라우트 핸들러로 가는 이동이라 <Link>(미리 가져오기 · 화면 안 이동)가 아니라 <a> 다.
            누르는 순간 남아 있던 액세스 토큰을 지운다 — 다른 계정으로 로그인해도 앞 계정의 토큰이 쓰이지 않게.
            시안은 노란 버튼 — 그 색 토큰이 없어 시안 값 받기 전 지금 버튼 색으로 둔다 */}
        <a
          href={kakaoLoginPath}
          onClick={clearAccessToken}
          className="inline-flex h-dimension-48 items-center justify-center rounded-12 bg-gray-900 typo-body-1-normal-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 active:bg-gray-700"
        >
          카카오로 시작하기
        </a>
      </div>
    </main>
  );
}

interface LoginToastProps {
  message: string;
}

/**
 * 버튼 위 안내(시안 Toast/Toast). 시안의 체크 아이콘은 아직 내보내지 않아 빠져 있고,
 * 바탕색은 시안 값 받기 전 가까운 회색 토큰이다. 사라지는 시간은 시안에 없어 그대로 둔다.
 */
function LoginToast({ message }: LoginToastProps) {
  return (
    <p
      role="status"
      className="rounded-16 bg-gray-500 p-16 typo-body-1-normal-medium text-white"
    >
      {message}
    </p>
  );
}
