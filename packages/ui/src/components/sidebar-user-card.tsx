import { ChevronDown } from 'lucide-react';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@workspace/ui/components/sidebar';

interface SidebarUserCardProps {
  name: string;
  role: string;
  avatar?: string;
  collapsed?: boolean;
}

export function SidebarUserCard({ name, role, avatar, collapsed = false }: SidebarUserCardProps) {
  const defaultAvatar = 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg';
  const src = avatar || defaultAvatar;
  const tooltip = role ? `${name} — ${role}` : name;

  if (collapsed) {
    return (
      <SidebarMenu>
        <SidebarMenuItem className="flex justify-center">
          <SidebarMenuButton
            tooltip={tooltip}
            className="rounded-full overflow-hidden group-data-[collapsible=icon]:p-0!"
          >
            <img src={src} alt={name} className="w-full h-full rounded-full object-cover" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <div className="flex items-center space-x-3 bg-dark-bg rounded-lg p-3">
      <img src={src} alt={name} className="w-10 h-10 rounded-full" />
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm truncate">{name}</div>
        {role && (
          <div className="text-xs text-dark-text-secondary truncate">{role}</div>
        )}
      </div>
      <ChevronDown className="text-dark-text-secondary" size={12} />
    </div>
  );
}
