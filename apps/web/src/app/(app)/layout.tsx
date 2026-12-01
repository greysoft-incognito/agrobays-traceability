import { MobileNav, Sidebar } from '@/components/shell/Sidebar';
import { TopBar } from '@/components/shell/TopBar';

export default function WorkspaceLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <Sidebar />
      <MobileNav />
      <main className="flex min-w-0 flex-1 flex-col gap-7 px-4 pt-6 pb-10 sm:px-8 lg:px-10 lg:pt-7">
        <TopBar />
        {children}
      </main>
    </div>
  );
}
