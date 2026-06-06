import { NavGroup } from '@/components/layout/nav-group';
import { useAuth } from '@/stores/authStore';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from '@workspace/ui/components/sidebar';
import { SidebarBrand } from '@workspace/ui/components/sidebar-brand';
import { SidebarUserCard } from '@workspace/ui/components/sidebar-user-card';
import { sidebarData } from './data/sidebar-data';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth();
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  const userName = user
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`.trim()
    : 'Utilisateur';
  const userAvatar = user?.avatar ?? undefined;
  const userRole = user?.role ?? 'Client';

  return (
    <Sidebar
      collapsible="icon"
      variant="floating"
      {...props}
      sidebarClassName="bg-dark-card group-data-[variant=floating]:border-r group-data-[variant=floating]:border-dark-border group-data-[variant=floating]:flex group-data-[variant=floating]:flex-col"
    >
      <SidebarHeader className="p-0">
        <SidebarBrand
          name={sidebarData.team.name}
          logo={sidebarData.team.logo}
          description={sidebarData.team.description}
          collapsed={isCollapsed}
        />
      </SidebarHeader>
      <SidebarContent className="gap-0">
        <div className="p-4 border-b border-dark-border">
          <SidebarUserCard
            name={userName}
            role={userRole}
            avatar={userAvatar}
            collapsed={isCollapsed}
          />
        </div>
        {sidebarData.navGroups.map((group) => (
          <NavGroup key={group.title} {...group} />
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
