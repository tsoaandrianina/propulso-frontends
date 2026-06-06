'use client';

import { ClientsHeader } from './components/clients-header';
import { ClientsListView } from './components/clients-list-view';
import { ClientsImportDialog } from './components/clients-import-dialog';
import { Main } from '@/components/layout/main';
import { useState } from 'react';

export default function ClientsPage() {
  const [search, setSearch] = useState('');
  const [isImportOpen, setIsImportOpen] = useState(false);

  return (
    <>
      <ClientsHeader
        search={search}
        onSearchChange={setSearch}
        onImportClick={() => setIsImportOpen(true)}
      />
      <Main className="p-6 overflow-hidden flex flex-col min-h-0">
        <ClientsListView search={search} />
      </Main>
      <ClientsImportDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
      />
    </>
  );
}
