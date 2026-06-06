import { useFloorsQuery } from "@/hooks/api/query/use-floors";
import { useState } from "react";
import { FloorsPrimaryButtons } from "./components/floors-primary-buttons";
import { FloorsTable } from "./components/floors-table";
import { columns } from "./components/floors-columns";
import FloorsProvider from "./context/floors-context";
import { Header } from "@/components/layout/header";
import { Search } from "@/components/search";
import { ThemeSwitch } from "@/components/theme-switch";
import { ProfileDropdown } from "@/components/profile-dropdown";
import { Main } from "@/components/layout/main";
import { FloorsDialogs } from "./components/floors-dialogs";

export default function Floors() {
  const [pageSize, setPageSize] = useState<number>(10);
  const {
    floors,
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
  } = useFloorsQuery({ pageSize });

  return (
    <FloorsProvider>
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
              Liste des étages
            </h2>
            <p className="text-muted-foreground">Gérer vos étages ici.</p>
          </div>
          <FloorsPrimaryButtons />
        </div>
        <div className="-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-y-0 lg:space-x-12">
          <FloorsTable
            data={floors}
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
      <FloorsDialogs />
    </FloorsProvider>
  );
}
