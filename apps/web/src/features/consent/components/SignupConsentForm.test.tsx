// 잡으려는 실패: 필수를 다 켜지 않았는데 시작 버튼이 눌리는 것, "모두 동의해요"와 각 항목이 서로 어긋나는 것
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { SignupConsentForm } from '@/features/consent/components/SignupConsentForm';

const REQUIRED = [
  '[필수] 만 14세 이상이에요',
  '[필수] 서비스 이용약관',
  '[필수] 개인정보 수집 · 이용',
  '[필수] 외부 AI 전송 동의 (처리위탁 · 국외 이전)',
];

describe('SignupConsentForm', () => {
  it('모두 동의해요를 켜면 필수 넷이 켜지고 시작 버튼이 켜진다, 끄면 다 꺼진다', async () => {
    const user = userEvent.setup();
    render(<SignupConsentForm />);
    const start = screen.getByRole('button', { name: '동의하고 시작하기' });
    const all = screen.getByRole('checkbox', { name: '모두 동의해요' });
    expect(start).toBeDisabled();

    await user.click(all);
    for (const name of REQUIRED)
      expect(screen.getByRole('checkbox', { name })).toBeChecked();
    expect(start).toBeEnabled();

    await user.click(all);
    for (const name of REQUIRED)
      expect(screen.getByRole('checkbox', { name })).not.toBeChecked();
    expect(start).toBeDisabled();
  });

  it('필수를 하나씩 다 켜야 모두 동의해요와 시작 버튼이 켜진다', async () => {
    const user = userEvent.setup();
    render(<SignupConsentForm />);
    const start = screen.getByRole('button', { name: '동의하고 시작하기' });

    for (const name of REQUIRED.slice(0, 3))
      await user.click(screen.getByRole('checkbox', { name }));
    expect(start).toBeDisabled();
    expect(
      screen.getByRole('checkbox', { name: '모두 동의해요' }),
    ).not.toBeChecked();

    await user.click(screen.getByRole('checkbox', { name: REQUIRED[3] }));
    expect(start).toBeEnabled();
    expect(
      screen.getByRole('checkbox', { name: '모두 동의해요' }),
    ).toBeChecked();
  });

  it('보기는 각 약관 화면으로 간다', () => {
    render(<SignupConsentForm />);

    expect(
      screen
        .getAllByRole('link', { name: /보기$/ })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/terms', '/privacy-policy', '/ai-consent']);
  });
});
