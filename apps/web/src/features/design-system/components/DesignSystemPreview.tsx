import type { DesignSystemPreviewData } from '@/features/design-system/utils';

import { ColorSection } from './ColorSection';
import { ExamplesSection } from './ExamplesSection';
import { ScaleSection } from './ScaleSection';
import { ShadowSection } from './ShadowSection';
import { StatusSection } from './StatusSection';
import { TypographySection } from './TypographySection';

interface DesignSystemPreviewProps {
  preview: DesignSystemPreviewData;
}

/** Figma 토큰이 웹에서 어떻게 그려지는지 한 화면에 — 토큰 칸의 값은 전부 figma-tokens.json 에서 온다. 마지막 Examples 칸만 지울 예시 */
export function DesignSystemPreview({ preview }: DesignSystemPreviewProps) {
  return (
    <main className="flex flex-col gap-48 px-20 py-40">
      <header className="flex flex-col gap-4">
        <h1 className="typo-title-1-bold">{preview.title}</h1>
        <p className="typo-caption-1-regular text-gray-500">
          {preview.exportedAt}
        </p>
      </header>
      <ColorSection colors={preview.colors} />
      <StatusSection modes={preview.statusModes} statuses={preview.statuses} />
      <TypographySection typography={preview.typography} />
      <ScaleSection scales={preview.scales} />
      <ShadowSection shadows={preview.shadows} />
      <ExamplesSection />
    </main>
  );
}
