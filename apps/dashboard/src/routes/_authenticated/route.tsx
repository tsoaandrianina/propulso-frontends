import { AuthGuard } from '@/components/auth/auth-guard';
import { AppSidebar } from '@/components/layout/app-sidebar';
import SkipToMain from '@/components/skip-to-main';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { SidebarProvider } from '@workspace/ui/components/sidebar';
import { cn } from '@workspace/ui/lib/utils';
import Cookies from 'js-cookie';

export const Route = createFileRoute('/_authenticated')({
  component: RouteComponent,
});

function RouteComponent() {
  const defaultOpen = Cookies.get('sidebar_state') !== 'false';
  return (
    <AuthGuard>
      <SidebarProvider defaultOpen={defaultOpen} className='bg-dark-card'>
        <SkipToMain />
        <AppSidebar className='bg-dark-card'/>
        <div
          id="content"
          className={cn(
            'ml-auto w-full max-w-full',
            'peer-data-[state=collapsed]:w-[calc(100%-var(--sidebar-width-icon)-1rem)]',
            'peer-data-[state=expanded]:w-[calc(100%-var(--sidebar-width))]',
            'sm:transition-[width] sm:duration-200 sm:ease-linear',
            'flex h-svh flex-col',
            'group-data-[scroll-locked=1]/body:h-full',
            'has-[main.fixed-main]:group-data-[scroll-locked=1]/body:h-svh',
          )}
        >
          <Outlet />
        </div>
      </SidebarProvider>
    </AuthGuard>
  );
}
