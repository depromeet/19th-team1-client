// 잡으려는 실패: 토스트가 화면 낭독기에 알려지지 않는 것(C-43 aria-live)
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Toast } from '@/components/toast/Toast';

describe('Toast', () => {
  it('글자를 status 로 알린다', () => {
    render(<Toast variant="positive">로그아웃했어요.</Toast>);

    expect(screen.getByRole('status')).toHaveTextContent('로그아웃했어요.');
  });
});
