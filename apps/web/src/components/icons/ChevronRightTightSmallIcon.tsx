import { type IconProps, SvgIcon } from '@/components/icons/SvgIcon';

/** 시안 `Icon/Normal/Chevron Right` · Name=chevronRightTightSmall — 세로로 긴 1:2 칸 */
export function ChevronRightTightSmallIcon({ className }: IconProps) {
  return (
    <SvgIcon viewBox="0 0 12 24" className={className}>
      <path d="M2.86364 4.86346C2.51217 5.21493 2.51217 5.78478 2.86364 6.13625L8.72725 11.9999L2.86364 17.8635C2.51217 18.2149 2.51217 18.7848 2.86364 19.1362C3.21511 19.4877 3.78496 19.4877 4.13643 19.1362L10.6364 12.6362C10.9879 12.2848 10.9879 11.7149 10.6364 11.3635L4.13643 4.86346C3.78496 4.51199 3.21511 4.51199 2.86364 4.86346Z" />
    </SvgIcon>
  );
}
