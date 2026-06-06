'use client';

import { KanbanBoard } from './components/kanban-board';
import { KanbanHeader } from './components/kanban-header';
import { LeadsListView } from './components/leads-list-view';
import { useKanbanStore } from './stores/kanban-store';
import { useUiPreferencesStore } from '@/stores/ui-preferences-store';
import { useLeadQuery } from '@/hooks/api/query/use-leads';
import { useEffect } from 'react';
import {
  Drawer,
} from '@workspace/ui/components/drawer';
import { CreateLeadDrawerContent } from './components/create-lead-drawer-content';
import { LeadSidebarContent } from './components/lead-sidebar-drawer-content';
import './components/kanban.module.css';

interface LeadsKanbanProps {
  leadIdFromUrl?: number;
}

export default function LeadsKanban({ leadIdFromUrl }: LeadsKanbanProps) {
  const {
    isCreateLeadDrawerOpen,
    setCreateLeadDrawerOpen,
    createLeadPipelineStage,
    isLeadSidebarOpen,
    setLeadSidebarOpen,
    selectedLead,
    openLeadSidebar,
  } = useKanbanStore();
  const viewMode = useUiPreferencesStore((state) => state.leadsViewMode);

  const { data: leadFromUrl } = useLeadQuery(leadIdFromUrl ?? null);

  useEffect(() => {
    if (leadFromUrl) {
      openLeadSidebar(leadFromUrl);
    }
  }, [leadFromUrl, openLeadSidebar]);

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Drawer
          open={isCreateLeadDrawerOpen}
          onOpenChange={setCreateLeadDrawerOpen}
          direction="right"
        >
          <div className="flex h-full flex-col">
            <KanbanHeader />
            {viewMode === 'kanban' ? <KanbanBoard /> : <LeadsListView />}
          </div>
          <CreateLeadDrawerContent
            open={isCreateLeadDrawerOpen}
            onSuccess={(lead) => {
              setCreateLeadDrawerOpen(false);
              if (lead) {
                openLeadSidebar(lead);
              }
            }}
            onCancel={() => setCreateLeadDrawerOpen(false)}
            initialPipelineStage={createLeadPipelineStage}
          />
        </Drawer>
      </div>
      {isLeadSidebarOpen && (
        <aside className="flex h-full w-[440px] shrink-0 flex-col border-l border-dark-border bg-dark-bg">
          <LeadSidebarContent
            lead={selectedLead}
            onClose={() => setLeadSidebarOpen(false)}
          />
        </aside>
      )}
    </div>
  );
}

