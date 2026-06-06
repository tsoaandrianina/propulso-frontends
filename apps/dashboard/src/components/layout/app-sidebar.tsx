import { NavGroup } from '@/components/layout/nav-group';
import { useAuth } from '@/hooks/use-auth';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@workspace/ui/components/sidebar';
import { Kanban, Plus } from 'lucide-react';
import { FaChevronDown } from 'react-icons/fa';
import { useState } from 'react';
import { sidebarData } from './data/sidebar-data';
import Team from './team';
import { ProgramsActionDialog } from '@/features/programs/components/programs-action-dialog';
import { useKanbanStore } from '@/features/leads/stores/kanban-store';
import { Drawer } from '@workspace/ui/components/drawer';
import { CreateLeadDrawerContent } from '@/features/leads/components/create-lead-drawer-content';
import { useNavigate } from '@tanstack/react-router';
import type { LeadResponse } from '@/features/leads/schemas';
import type { Program } from '@/features/programs/schemas';



export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth();
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';
  const navigate = useNavigate();
  const [openProgramDialog, setOpenProgramDialog] = useState(false);
  const {
    setCreateLeadDrawerOpen,
    setCreateLeadPipelineStage,
    isCreateLeadDrawerOpen,
    openLeadSidebar,
  } = useKanbanStore();
  const userName = user 
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`.trim()
    : 'Utilisateur';
  const userAvatar = user?.avatar || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg';
  const userRole = user?.role ?? 'Directeur Commercial';
  const handleCreateLead = () => {
    setCreateLeadPipelineStage('Nouveaux prospects');
    setCreateLeadDrawerOpen(true);
  };
  const handleLeadSaved = (lead?: LeadResponse) => {
    setCreateLeadDrawerOpen(false);
    if (!lead?.id) return;
    openLeadSidebar(lead);
    void navigate({ to: '/leads' });
  };
  const handleProgramSaved = (program?: Program) => {
    if (!program?.id) return;
    void navigate({ to: `/programs/${program.id}/details` });
  };

  return (
    <>
      <Sidebar
        collapsible="icon"
        variant="floating"
        {...props}
        sidebarClassName="bg-dark-card group-data-[variant=floating]:border-r group-data-[variant=floating]:border-dark-border group-data-[variant=floating]:flex group-data-[variant=floating]:flex-col"
      >
        <SidebarHeader className="p-0">
          <Team
            name={sidebarData.team.name}
            logo={sidebarData.team.logo}
            description={sidebarData.team.description}
            collapsed={isCollapsed}
          />
        </SidebarHeader>
        <SidebarContent className="gap-0">
          <div className="p-4 border-b border-dark-border">
            {isCollapsed ? (
              <SidebarMenu>
                <SidebarMenuItem className="flex justify-center">
                <SidebarMenuButton
                  tooltip={`${userName} — ${userRole}`}
                  className="rounded-full overflow-hidden group-data-[collapsible=icon]:p-0!"
                >
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-full h-full rounded-full object-cover"
                  />
                </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            ) : (
              <div className="flex items-center space-x-3 bg-dark-bg rounded-lg p-3">
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-10 h-10 rounded-full"
                />
                <>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{userName}</div>
                    <div className="text-xs text-dark-text-secondary truncate">
                      {userRole}
                    </div>
                  </div>
                  <FaChevronDown className="text-dark-text-secondary text-xs" />
                </>
              </div>
            )}
          </div>
          <div className="p-4 border-b border-dark-border">
            {isCollapsed ? (
              <SidebarMenu className="gap-2">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Nouveau Prospect"
                    className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded-lg text-xs font-medium transition-all justify-center"
                    onClick={handleCreateLead}
                  >
                    <Kanban />
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Nouveau Programme"
                    className="bg-purple-600 hover:bg-purple-700 text-white p-1 rounded-lg text-xs font-medium transition-all justify-center"
                    onClick={() => setOpenProgramDialog(true)}
                  >
                    <Plus />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  className="relative flex items-center justify-center gap-1 overflow-hidden bg-blue-600 hover:bg-blue-700 text-white px-1.5 py-2 rounded-lg text-xs font-medium transition-all"
                  onClick={handleCreateLead}
                  type="button"
                >
                  <Kanban />
                  Prospect
                </button>
                <button
                  className="relative flex items-center justify-center gap-1 overflow-hidden bg-purple-600 hover:bg-purple-700 text-white px-1.5 py-2 rounded-lg text-xs font-medium transition-all"
                  onClick={() => setOpenProgramDialog(true)}
                  type="button"
                >
                  <Plus />
                  Programme
                </button>
              </div>
            )}
          </div>
          {sidebarData.navGroups.map((props) => (
            <NavGroup key={props.title} {...props} />
          ))}
          <ProgramsActionDialog
            open={openProgramDialog}
            onOpenChange={setOpenProgramDialog}
            onSuccess={handleProgramSaved}
          />
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <Drawer
        open={isCreateLeadDrawerOpen}
        onOpenChange={setCreateLeadDrawerOpen}
        direction="right"
      >
        <CreateLeadDrawerContent
          open={isCreateLeadDrawerOpen}
          onSuccess={handleLeadSaved}
          onCancel={() => setCreateLeadDrawerOpen(false)}
          initialPipelineStage="Nouveaux prospects"
        />
      </Drawer>
    </>
  );
}
