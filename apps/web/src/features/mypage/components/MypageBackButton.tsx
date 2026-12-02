'use client';

/**
 * 마이페이지 첫 화면 왼쪽 위 뒤로 가기 — 시안 `Button/Button` Outlined · Icon Only · Medium.
 */
import { useRouter } from 'next/navigation';

import { Button } from '@/components/button/Button';
import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon';

export function MypageBackButton() {
  const router = useRouter();

  return (
    <Button
      variant="outlined"
      size="medium"
      icon={ChevronLeftIcon}
      aria-label="뒤로 가기"
      onClick={() => router.back()}
    />
  );
}
