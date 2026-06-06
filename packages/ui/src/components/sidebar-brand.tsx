import type { ReactNode } from 'react';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@workspace/ui/components/sidebar';

interface SidebarBrandProps {
  name: string;
  logo: ReactNode;
  description?: string;
  collapsed?: boolean;
}

export function SidebarBrand({ name, logo, description, collapsed = false }: SidebarBrandProps) {
  const tooltip = `${name}${description ? ` — ${description}` : ''}`;

  if (collapsed) {
    return (
      <div className="p-4 border-b border-dark-border flex justify-center">
        <SidebarMenu>
          <SidebarMenuItem className="flex justify-center">
            <SidebarMenuButton
              tooltip={tooltip}
              className="bg-linear-to-br from-blue-600 to-purple-600 w-10 h-10 rounded-xl flex items-center justify-center p-0"
            >
              {logo}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </div>
    );
  }

  return (
    <div className="p-6 border-b border-dark-border">
      <div className="flex items-center space-x-3">
        <div className="bg-linear-to-br from-blue-600 to-purple-600 w-10 h-10 rounded-xl flex items-center justify-center">
          {logo}
        </div>
        <div>
          <h1 className="text-xl font-bold bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            {name}
          </h1>
          {description && (
            <p className="text-xs text-dark-text-secondary">{description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
