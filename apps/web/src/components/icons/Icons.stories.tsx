import type { ComponentType } from 'react';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { BookmarkIcon } from '@/components/icons/BookmarkIcon';
import { BubbleFillIcon } from '@/components/icons/BubbleFillIcon';
import { BubbleIcon } from '@/components/icons/BubbleIcon';
import { BulbFillIcon } from '@/components/icons/BulbFillIcon';
import { BulbIcon } from '@/components/icons/BulbIcon';
import { CheckThickIcon } from '@/components/icons/CheckThickIcon';
import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon';
import { ChevronLeftThickIcon } from '@/components/icons/ChevronLeftThickIcon';
import { ChevronRightSmallIcon } from '@/components/icons/ChevronRightSmallIcon';
import { ChevronRightTightSmallIcon } from '@/components/icons/ChevronRightTightSmallIcon';
import { CircleCheckFillIcon } from '@/components/icons/CircleCheckFillIcon';
import { CircleExclamationFillIcon } from '@/components/icons/CircleExclamationFillIcon';
import { CircleExclamationIcon } from '@/components/icons/CircleExclamationIcon';
import { MoreHorizontalIcon } from '@/components/icons/MoreHorizontalIcon';
import { PlusIcon } from '@/components/icons/PlusIcon';
import { PlusThickIcon } from '@/components/icons/PlusThickIcon';
import { SendFillIcon } from '@/components/icons/SendFillIcon';
import type { IconProps } from '@/components/icons/SvgIcon';
import { TrashIcon } from '@/components/icons/TrashIcon';
import { TriangleExclamationFillIcon } from '@/components/icons/TriangleExclamationFillIcon';

const ICONS: Record<string, ComponentType<IconProps>> = {
  BookmarkIcon,
  BubbleIcon,
  BubbleFillIcon,
  BulbIcon,
  BulbFillIcon,
  CheckThickIcon,
  ChevronLeftIcon,
  ChevronLeftThickIcon,
  ChevronRightSmallIcon,
  ChevronRightTightSmallIcon,
  CircleCheckFillIcon,
  CircleExclamationIcon,
  CircleExclamationFillIcon,
  MoreHorizontalIcon,
  PlusIcon,
  PlusThickIcon,
  SendFillIcon,
  TrashIcon,
  TriangleExclamationFillIcon,
};

/** `icons/` 의 아이콘 전부 — 글자색으로 칠해서 감싼 요소의 `text-*` 를 따른다 */
function IconGallery() {
  return (
    <ul className="grid grid-cols-3 gap-16">
      {Object.entries(ICONS).map(([name, Icon]) => (
        <li key={name} className="flex flex-col items-center gap-8">
          <Icon className="size-dimension-24 text-gray-900" />
          <span className="typo-caption-1-regular text-gray-700/61">
            {name}
          </span>
        </li>
      ))}
    </ul>
  );
}

const meta = {
  title: '컴포넌트/Icons',
  component: IconGallery,
} satisfies Meta<typeof IconGallery>;

export default meta;

export const All: StoryObj<typeof meta> = {};
