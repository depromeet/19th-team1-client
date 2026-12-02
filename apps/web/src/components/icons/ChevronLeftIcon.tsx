import { type IconProps, SvgIcon } from '@/components/icons/SvgIcon';

/** 시안 `Icon/Normal/Chevron Left` · Name=chevronLeft */
export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <SvgIcon viewBox="0 0 24 24" className={className}>
      <path d="M16.1363 3.36288C16.4878 3.71435 16.4878 4.2842 16.1363 4.63567L8.7727 11.9993L16.1363 19.3629C16.4878 19.7143 16.4878 20.2842 16.1363 20.6357C15.7848 20.9871 15.215 20.9871 14.8635 20.6357L6.86351 12.6357C6.51204 12.2842 6.51204 11.7143 6.86351 11.3629L14.8635 3.36288C15.215 3.01141 15.7848 3.01141 16.1363 3.36288Z" />
    </SvgIcon>
  );
}
