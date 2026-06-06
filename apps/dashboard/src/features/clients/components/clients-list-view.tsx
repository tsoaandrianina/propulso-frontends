'use client';

import { useEffect, useMemo, useRef } from 'react';
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/ui/components/table';
import { cn } from '@workspace/ui/lib/utils';
import { Skeleton } from '@workspace/ui/components/skeleton';
import { useInfiniteCustomersQuery } from '@/hooks/api/query/use-customers';
import type { CustomerResponse } from '../schemas';

const columns: ColumnDef<CustomerResponse>[] = [
  {
    id: 'client',
    header: 'Client',
    cell: ({ row }) => {
      const firstName = row.original.firstName?.trim();
      const lastName = row.original.lastName?.trim();
      const name =
        firstName || lastName
          ? [firstName, lastName].filter(Boolean).join(' ')
          : row.original.id != null
            ? `Client #${row.original.id}`
            : 'Client';
      return <div className="font-medium">{name}</div>;
    },
  },
  {
    id: 'email',
    header: 'Email',
    cell: ({ row }) => row.original.email || '-',
  },
  {
    id: 'phone',
    header: 'Téléphone',
    cell: ({ row }) => row.original.phone || '-',
  },
];

interface ClientsListViewProps {
  search: string;
}

export function ClientsListView({ search }: ClientsListViewProps) {
  const {
    customers,
    isLoading,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteCustomersQuery({ pageSize: 20, filter: search });

  const filteredClients = useMemo(() => customers, [customers]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const showSkeleton = isLoading && filteredClients.length === 0;

  useEffect(() => {
    if (!hasNextPage || isFetching) {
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
  }, [fetchNextPage, hasNextPage, isFetching]);

  const table = useReactTable({
    data: filteredClients,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
      <section className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
        <div className="w-full max-w-full overflow-x-auto no-scrollbar">
          <Table className="w-full min-w-max">
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                      key={headerGroup.id}
                      className="group/row border-b border-dark-border bg-dark-bg"
                    >
                      {headerGroup.headers.map((header) => (
                        <TableHead
                          key={header.id}
                          className={cn(
                            'h-auto p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider',
                            header.column.columnDef.meta?.className ?? '',
                          )}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody className="divide-y divide-dark-border">
                  {showSkeleton ? (
                    Array.from({ length: 20 }).map((_, rowIndex) => (
                      <TableRow key={`clients-skeleton-${rowIndex}`} className="h-12">
                        {columns.map((column, colIndex) => (
                          <TableCell
                            key={`${column.id ?? 'col'}-${colIndex}`}
                            className="p-4"
                          >
                            <Skeleton className="h-4 w-24" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && 'selected'}
                        className="group/row h-12 border-dark-border hover:bg-dark-bg/40"
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className={cn(
                              'p-4 text-white',
                              cell.column.columnDef.meta?.className ?? '',
                            )}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow className="h-12">
                      <TableCell
                        colSpan={columns.length}
                        className="h-24 text-center text-dark-text-secondary"
                      >
                        Aucun client trouvé.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
        </div>
      </section>
      <div ref={loadMoreRef} />
      {isFetchingNextPage && (
        <div className="text-center text-xs text-dark-text-secondary py-4">
          Chargement...
        </div>
      )}
      {!hasNextPage && filteredClients.length > 0 && (
        <div className="text-center text-xs text-dark-text-secondary py-4">
          Tous les clients sont chargés.
        </div>
      )}
    </div>
  );
}
