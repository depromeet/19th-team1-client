import type { DesignSystemPreviewData } from '@/features/design-system/utils';

import { PreviewSection } from './PreviewSection';

interface ShadowSectionProps {
  shadows: DesignSystemPreviewData['shadows'];
}

export function ShadowSection({ shadows }: ShadowSectionProps) {
  return (
    <PreviewSection id="shadow" title="Shadow">
      <ul className="grid grid-cols-2 gap-24 md:grid-cols-5">
        {shadows.map((shadow) => (
          <li key={shadow.name} className="flex flex-col gap-12">
            <div
              className="h-dimension-64 rounded-12 bg-white"
              style={shadow.style}
            />
            <p className="typo-caption-1-bold">{shadow.name}</p>
            <p className="typo-caption-2-regular text-gray-500">
              {shadow.className}
            </p>
          </li>
        ))}
      </ul>
    </PreviewSection>
  );
}
