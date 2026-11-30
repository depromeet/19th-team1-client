import { ExampleButton } from '@/features/design-system/examples/ExampleButton';
import { ExampleTextField } from '@/features/design-system/examples/ExampleTextField';

import { PreviewSection } from './PreviewSection';

/**
 * ⚠️ 예시 칸 — 시안의 컴포넌트가 나오면 examples/ 폴더와 함께 지운다(이슈 #8).
 * 글자는 변형 · 상태 이름만 쓴다(시안 문구가 아님).
 */
export function ExamplesSection() {
  return (
    <PreviewSection id="examples" title="Examples">
      <p className="typo-label-1-normal-bold text-foreground-negative-strong">
        시안 전 임시 예시 — 시안의 컴포넌트가 나오면 지운다
      </p>
      <div className="flex flex-wrap items-center gap-12">
        <ExampleButton>Primary</ExampleButton>
        <ExampleButton variant="secondary">Secondary</ExampleButton>
        <ExampleButton size="small">Small</ExampleButton>
        <ExampleButton disabled>Disabled</ExampleButton>
      </div>
      <div className="grid gap-16 md:grid-cols-2">
        <ExampleTextField id="example-default" label="Default" />
        <ExampleTextField
          id="example-error"
          label="Error"
          errorMessage="Error message"
        />
      </div>
    </PreviewSection>
  );
}
