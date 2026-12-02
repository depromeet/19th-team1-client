import { type IconProps, SvgIcon } from '@/components/icons/SvgIcon';

/** 시안 `Icon/Normal/Chevron Left` · Name=chevronLeftThick */
export function ChevronLeftThickIcon({ className }: IconProps) {
  return (
    <SvgIcon viewBox="0 0 24 24" className={className}>
      <path d="M16.4195 3.08013C16.9271 3.58781 16.9271 4.41093 16.4195 4.91861L9.3387 11.9994L16.4195 19.0801C16.9271 19.5878 16.9271 20.4109 16.4195 20.9186C15.9118 21.4263 15.0887 21.4263 14.581 20.9186L6.58098 12.9186C6.0733 12.4109 6.0733 11.5878 6.58098 11.0801L14.581 3.08013C15.0887 2.57245 15.9118 2.57245 16.4195 3.08013Z" />
    </SvgIcon>
  );
}
