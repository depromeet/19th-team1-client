// 잡으려는 실패: 예시 입력 칸이 이름 없이 그려지거나, 오류가 화면 낭독기에 닿지 않는 것(C-43)
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ExampleTextField } from './ExampleTextField';

describe('ExampleTextField (예시 — 시안이 나오면 지운다)', () => {
  it('label 로 입력 칸을 찾을 수 있다', () => {
    render(<ExampleTextField id="nickname" label="닉네임" />);

    const input = screen.getByRole('textbox', { name: '닉네임' });
    expect(input).not.toHaveAttribute('aria-invalid', 'true');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('오류가 있으면 입력 칸이 잘못됨을 알리고 오류 문구를 설명으로 잇는다', () => {
    render(
      <ExampleTextField
        id="nickname"
        label="닉네임"
        errorMessage="닉네임을 입력해 주세요"
      />,
    );

    const input = screen.getByRole('textbox', { name: '닉네임' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('닉네임을 입력해 주세요');
  });
});
