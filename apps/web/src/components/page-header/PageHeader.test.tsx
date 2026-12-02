// 잡으려는 실패: 뒤로 가기 버튼이 이름 없이 그려지거나, 눌러도 넘겨받은 동작을 부르지 않는 것
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PageHeader } from '@/components/page-header/PageHeader';

describe('PageHeader', () => {
  it('제목을 화면 제목으로 그리고, 뒤로 가기를 누르면 onBack 을 부른다', async () => {
    const onBack = vi.fn();
    render(<PageHeader onBack={onBack}>계정 정보</PageHeader>);

    expect(
      screen.getByRole('heading', { level: 1, name: '계정 정보' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
