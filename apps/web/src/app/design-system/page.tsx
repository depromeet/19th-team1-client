import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { DesignSystemPreview } from '@/features/design-system/components/DesignSystemPreview';
import {
  isDesignSystemPreviewVisible,
  toPreview,
} from '@/features/design-system/utils';
import { getDeployEnv } from '@/lib/env';
import rawTokens from '@/styles/tokens/figma-tokens.json';
import { figmaTokensSchema } from '@/styles/tokens/figma-tokens.schema';

export const metadata: Metadata = {
  title: 'Design System',
  robots: { index: false },
};

export default function DesignSystemPage() {
  if (!isDesignSystemPreviewVisible(getDeployEnv())) notFound();
  return (
    <DesignSystemPreview
      preview={toPreview(figmaTokensSchema.parse(rawTokens))}
    />
  );
}
