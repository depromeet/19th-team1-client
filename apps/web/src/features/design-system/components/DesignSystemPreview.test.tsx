// 잡으려는 실패: 실제 토큰 JSON 으로 미리 보기를 그릴 때 칸이 빠지거나, Dark 칸이 Dark 값을 읽지 못하는 것
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { toPreview } from '@/features/design-system/utils';
import { readFigmaTokens } from '@/styles/tokens/build-tokens';

import { DesignSystemPreview } from './DesignSystemPreview';

describe('DesignSystemPreview', () => {
  it('Figma 문서의 칸마다 제목과 토큰 이름을 그린다', () => {
    render(<DesignSystemPreview preview={toPreview(readFigmaTokens())} />);

    for (const title of [
      'Colors',
      'Status',
      'Typography',
      'Spacing',
      'Radius',
      'Opacity',
      'Dimension',
      'Shadow',
      'Examples',
    ]) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }
    expect(screen.getByText('gray/950')).toBeInTheDocument();
    expect(screen.getByText('Body 1 Normal/Bold')).toBeInTheDocument();
  });

  it('의미 색 표는 모드마다 칸이 있고, Dark 칸은 Dark 값을 읽는 속성 안에 있다', () => {
    render(<DesignSystemPreview preview={toPreview(readFigmaTokens())} />);

    const table = screen.getByRole('table');
    expect(
      within(table).getByRole('columnheader', { name: 'Dark' }),
    ).toBeInTheDocument();
    const row = within(table).getByRole('row', {
      name: /foreground\/inactive\/primary/,
    });
    const darkValue = within(row).getByText('gray/600');
    expect(darkValue.closest('[data-theme]')).toHaveAttribute(
      'data-theme',
      'dark',
    );
  });
});
