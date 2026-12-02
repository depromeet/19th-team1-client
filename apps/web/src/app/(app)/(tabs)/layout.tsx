import { MainTabBar } from '@/features/navigation/components/MainTabBar';

export default function TabsLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-1 flex-col">{children}</main>
      <MainTabBar />
    </div>
  );
}
