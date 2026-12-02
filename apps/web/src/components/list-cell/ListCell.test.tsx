// 잡으려는 실패: 줄이 다른 곳으로 가거나, 꺾쇠 아이콘이 링크 이름에 섞여 화면 낭독기가 글자만 읽지 못하는 것
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ListCell } from '@/components/list-cell/ListCell';

describe('ListCell', () => {
  it('글자를 이름으로 한 링크로 그린다', () => {
    render(<ListCell href="/mypage/account">계정 정보</ListCell>);

    const link = screen.getByRole('link');
    expect(link).toHaveAccessibleName('계정 정보');
    expect(link).toHaveAttribute('href', '/mypage/account');
  });
});
