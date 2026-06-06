import { Main } from '@/components/layout/main';
import { useInfiniteApartmentsQuery } from '@/hooks/api/query/use-apartments';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ApartmentsHeader } from './components/apartments-header';
import { columns } from './components/apartments-columns';
import { ApartmentsDialogs } from './components/apartments-dialogs';
import { ApartmentsTable } from './components/apartments-table';
import ApartmentsProvider from './context/apartments-context';
import type { Status } from '@workspace/ui/constants/status';

export default function Apartments() {
  const [pageSize] = useState<number>(20);
  const { program } = useSearch({ from: '/_authenticated/units/' });
  const navigate = useNavigate();
  const [programId, setProgramId] = useState<number | undefined>(program);
  const [status, setStatus] = useState<Status | null>(null);
  const [hasScrolled, setHasScrolled] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const {
    apartments,
    isLoading,
    isFetching,
    isError,
    hasNextPage,
    fetchNextPage,
    search,
    setSearch,
  } = useInfiniteApartmentsQuery({
    pageSize,
    program: programId,
    status,
  });

  useEffect(() => {
    setProgramId(program);
  }, [program]);

  useEffect(() => {
    if (!hasNextPage || isFetching || !hasScrolled) {
      return;
    }
    const root = listRef.current;
    const target = loadMoreRef.current;
    if (!root || !target) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      { root, rootMargin: '0px', threshold: 0.1 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetching, hasScrolled]);

  useEffect(() => {
    setHasScrolled(false);
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [search, programId, status]);

  return (
    <ApartmentsProvider>
      <ApartmentsHeader
        search={search}
        setSearch={setSearch}
        programId={programId}
        status={status}
        setStatus={setStatus}
        setProgramId={(val) => {
          setProgramId(val);
          if (program !== undefined) {
            navigate({
              to: '/units',
              search: {},
              replace: true,
            });
          }
        }}
      />
      <Main className="p-8 overflow-hidden flex flex-col gap-4">
        <div
          ref={listRef}
          className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-1 lg:flex-row lg:space-y-0 lg:space-x-12"
          onScroll={(event) => {
            if (!hasScrolled && event.currentTarget.scrollTop > 0) {
              setHasScrolled(true);
            }
          }}
        >
          <ApartmentsTable
            data={apartments}
            columns={columns}
            isError={isError}
            isLoading={isLoading}
          />
          <div ref={loadMoreRef} />
          {isFetching && !isLoading && (
            <div className="text-xs text-dark-text-secondary py-4">
              Chargement...
            </div>
          )}
          {!hasNextPage && apartments.length > 0 && (
            <div className="text-xs text-dark-text-secondary py-4">
              Tous les appartements sont chargés.
            </div>
          )}
        </div>
      </Main>
      <ApartmentsDialogs />
    </ApartmentsProvider>
  );
}
