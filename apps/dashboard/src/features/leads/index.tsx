import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { ProfileDropdown } from '@/components/profile-dropdown';
import { Search } from '@/components/search';
import { ThemeSwitch } from '@/components/theme-switch';
import { useLeadsQuery } from '@/hooks/api/query/use-leads';
import { useState } from 'react';
import { columns } from './components/leads-columns';
import { LeadsTable } from './components/leads-table';

export default function Leads() {
  const [pageSize, setPageSize] = useState<number>(10);
  const {
      leads,
    isLoading,
    isError,
    page,
    totalPages,
    search,
    canGoNext,
    canGoPrev,
    prev,
    next,
    first,
    last,
    setSearch
  } = useLeadsQuery({ pageSize });

  return (
    <>
      <Header fixed>
        <Search />
        <div className="ml-auto flex items-center space-x-4">
          <ThemeSwitch />
          <ProfileDropdown />
        </div>
      </Header>
      <Main>
        <div className="mb-2 flex flex-wrap items-center justify-between space-y-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Liste de leads
            </h2>
            <p className="text-muted-foreground">Gérer vos leads ici.</p>
          </div>
        </div>
        <div className="-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12">
          <LeadsTable
            data={leads}
            columns={columns}
            page={page}
            next={next}
            prev={prev}
            canGoNext={canGoNext}
            canGoPrev={canGoPrev}
            isError={isError}
            isLoading={isLoading}
            pageSize={pageSize}
            setPageSize={setPageSize}
            totalPages={totalPages}
            first={first}
            last={last}
            search={search}
            setSearch={setSearch}
          />
        </div>
      </Main>
    </>
  );
}
