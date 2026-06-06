import { Main } from '@/components/layout/main';
import { useDeletedProgramsQuery, useInfiniteProgramsQuery } from '@/hooks/api/query/use-programs';
import { Skeleton } from '@workspace/ui/components/skeleton';
import { useEffect, useRef, useState } from 'react';
import ProgramHeader from './components/header';
import { ProgramsDialogs } from './components/programs-dialogs';
import ProgramStats from './components/stats';
import ProgramsProvider from './context/programs-context';
import ProgramsGrid from './components/programs-grid';
import ProgramsList from './components/programs-list';
import { useProgramFilters } from './hooks/use-program-filters';
import { useUiPreferencesStore } from '@/stores/ui-preferences-store';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ProgramGridSkeleton = () => (
  <div className="grid gap-6">
    {Array.from({ length: 6 }).map((_, index) => (
      <div
        key={`program-grid-skeleton-${index}`}
        className="rounded-2xl border border-dark-border bg-dark-card p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-20 rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <div className="grid grid-cols-4 gap-4">
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
        </div>
        <Skeleton className="h-3 w-2/3" />
      </div>
    ))}
  </div>
);

const ProgramListSkeleton = ({ columnCount }: { columnCount: number }) => (
  <section className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
    <div className="overflow-x-auto overflow-y-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-dark-border bg-dark-bg">
            {Array.from({ length: columnCount }).map((_, index) => (
              <th key={`program-list-skeleton-head-${index}`} className="p-4">
                <Skeleton className="h-3 w-20" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-dark-border">
          {Array.from({ length: 8 }).map((_, index) => (
            <tr key={`program-list-skeleton-${index}`}>
              {Array.from({ length: columnCount }).map((_, colIndex) => (
                <td
                  key={`program-list-skeleton-${index}-${colIndex}`}
                  className={`p-4 ${colIndex >= columnCount - 2 ? 'text-center' : ''}`}
                >
                  <Skeleton className="h-4 w-24 mx-auto" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

function ActivePrograms({ viewMode }: { viewMode: 'grid' | 'list' }) {
  const [pageSize] = useState<number>(10);
  const programFilters = useProgramFilters();
  const { programs, isLoading, isFetching, hasNextPage, fetchNextPage } =
    useInfiniteProgramsQuery({ pageSize, filters: programFilters.filters });
  const listRef = useRef<HTMLDivElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const showSkeleton = isLoading && programs.length === 0;

  useEffect(() => {
    if (!hasNextPage || isFetching) return;
    const root = listRef.current;
    const target = loadMoreRef.current;
    if (!root || !target) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) fetchNextPage(); },
      { root, rootMargin: '0px', threshold: 0.1 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetching]);

  return (
    <div ref={listRef} className="h-full overflow-y-auto no-scrollbar">
      {showSkeleton ? (
        viewMode === 'grid' ? <ProgramGridSkeleton /> : <ProgramListSkeleton columnCount={9} />
      ) : viewMode === 'grid' ? (
        <ProgramsGrid programs={programs} />
      ) : (
        <ProgramsList programs={programs} />
      )}
      <div ref={loadMoreRef} />
      {isLoading && <div className="text-sm text-dark-text-secondary py-4">Chargement des programmes...</div>}
      {isFetching && !isLoading && <div className="text-xs text-dark-text-secondary py-4">Chargement...</div>}
      {!hasNextPage && programs.length > 0 && <div className="text-xs text-dark-text-secondary py-4">Tous les programmes sont chargés.</div>}
    </div>
  );
}

function DeletedPrograms({ viewMode, filters }: { viewMode: 'grid' | 'list'; filters: ReturnType<typeof useProgramFilters>['filters'] }) {
  const { programs, isLoading, total, page, totalPages, canGoNext, canGoPrev, next, prev } =
    useDeletedProgramsQuery({ pageSize: 10, filters });
  const showSkeleton = isLoading && programs.length === 0;

  return (
    <div className="h-full overflow-y-auto no-scrollbar">
      <div className="mb-6 flex items-center gap-3">
        <span className="text-sm text-dark-text-secondary">
          {total} programme{total !== 1 ? 's' : ''} supprimé{total !== 1 ? 's' : ''}
        </span>
      </div>
      {showSkeleton ? (
        viewMode === 'grid' ? <ProgramGridSkeleton /> : <ProgramListSkeleton columnCount={9} />
      ) : programs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-dark-text-secondary">
          <p className="text-lg font-medium">Aucun programme supprimé</p>
        </div>
      ) : viewMode === 'grid' ? (
        <ProgramsGrid programs={programs} isDeleted />
      ) : (
        <ProgramsList programs={programs} isDeleted />
      )}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 py-6">
          <button
            disabled={!canGoPrev}
            onClick={prev}
            className="flex items-center gap-1 text-sm text-dark-text-secondary hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="h-4 w-4" /> Précédent
          </button>
          <span className="text-sm text-dark-text-secondary">{page + 1} / {totalPages}</span>
          <button
            disabled={!canGoNext}
            onClick={next}
            className="flex items-center gap-1 text-sm text-dark-text-secondary hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Suivant <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function Programs() {
  const [showDeleted, setShowDeleted] = useState(false);
  const viewMode = useUiPreferencesStore((state) => state.programsViewMode);
  const setViewMode = useUiPreferencesStore((state) => state.setProgramsViewMode);
  const programFilters = useProgramFilters();

  return (
    <ProgramsProvider>
      <ProgramHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        search={programFilters.search}
        onSearchChange={programFilters.setSearch}
        selectedCity={programFilters.selectedCity}
        onCityChange={programFilters.setSelectedCity}
        selectedYearRange={programFilters.selectedYearRange}
        onYearRangeChange={programFilters.setSelectedYearRange}
        selectedStatus={programFilters.selectedStatus}
        onStatusChange={programFilters.setSelectedStatus}
        yearOptions={programFilters.yearOptions}
        statusOptions={programFilters.statusOptions}
        showDeleted={showDeleted}
        onToggleDeleted={() => setShowDeleted((v) => !v)}
      />
      <Main className="p-8 overflow-hidden flex flex-col">
        <ProgramStats />
        {showDeleted ? (
          <DeletedPrograms viewMode={viewMode} filters={programFilters.filters} />
        ) : (
          <ActivePrograms viewMode={viewMode} />
        )}
      </Main>
      <ProgramsDialogs />
    </ProgramsProvider>
  );
}
