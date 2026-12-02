// 잡으려는 실패: 글자를 눌러도 체크가 바뀌지 않거나(라벨 연결), 체크박스가 이름 없이 그려지는 것(C-43)
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Checkbox } from '@/components/checkbox/Checkbox';

describe('Checkbox', () => {
  it('글자를 이름으로 갖고, 글자를 눌러도 켜고 끈다', async () => {
    render(<Checkbox>채팅으로 원하는 정보를 찾기 어려워요</Checkbox>);

    const checkbox = screen.getByRole('checkbox', {
      name: '채팅으로 원하는 정보를 찾기 어려워요',
    });
    expect(checkbox).not.toBeChecked();
    await userEvent.click(
      screen.getByText('채팅으로 원하는 정보를 찾기 어려워요'),
    );
    expect(checkbox).toBeChecked();
  });
});
