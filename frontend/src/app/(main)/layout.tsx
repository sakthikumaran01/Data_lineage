
import { AppSidebar } from '@/components/layout/sidebar';
import { AppHeader } from '@/components/layout/header';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex h-screen flex-col">
        <AppHeader />
        <div className="flex h-[calc(100vh-4rem)] flex-1">
          <AppSidebar />
          <SidebarInset>
            <main className="h-full overflow-auto p-4 sm:p-6">
              {children}
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
