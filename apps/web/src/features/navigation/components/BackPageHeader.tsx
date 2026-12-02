'use client';

/**
 * 탭 밖 화면의 상단 — 공용 `PageHeader` 의 뒤로 가기를 브라우저 뒤로 가기에 잇는다.
 */
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { PageHeader } from '@/components/page-header/PageHeader';

interface BackPageHeaderProps {
  /** 제목 */
  children: ReactNode;
}

export function BackPageHeader({ children }: BackPageHeaderProps) {
  const router = useRouter();

  return <PageHeader onBack={() => router.back()}>{children}</PageHeader>;
}
