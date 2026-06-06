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
import { Skeleton } from '@workspace/ui/components/skeleton';
import { cn } from '@workspace/ui/lib/utils';
import { useKanbanStore } from '../stores/kanban-store';
import { useInfiniteLeadsQuery } from '@/hooks/api/query/use-leads';
import { formatAmount, formatBudget } from '../utils/format-amount';
import { FaFire } from 'react-icons/fa';
import { isLeadUrgent } from '../utils/is-lead-urgent';
import { applyFilters } from '../services/kanban';
import type { LeadResponse } from '../schemas';
import { formatAppZoneDateTimeLabel } from '@/lib/date-time';

const columns: ColumnDef<LeadResponse>[] = [
  {
    id: 'lead',
    header: 'Lead',
    cell: ({ row }) => {
      const lead = row.original;
      return (
        <div className="font-medium">
          {lead.customer?.firstName || lead.customer?.lastName
            ? [lead.customer?.firstName, lead.customer?.lastName]
              .filter(Boolean)
              .join(' ')
            : lead.id != null
              ? `Lead #${lead.id}`
              : 'Lead'}
        </div>
      );
    },
  },
  {
    id: 'pipelineStage',
    accessorKey: 'pipelineStage',
    header: 'Pipeline',
    cell: ({ row }) => row.getValue('pipelineStage') || '-',
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'Statut',
    cell: ({ row }) => {
      const lead = row.original;
      const urgent = isLeadUrgent(lead);
      return (
        <div className="flex items-center gap-2">
          <span>{lead.status}</span>
          {urgent && (
            <span className="flex items-center gap-1 text-red-400">
              <FaFire className="h-4 w-4" />
              <span className="text-xs text-red-400">(urgent)</span>
            </span>
          )}
        </div>
      );
    },
  },
  {
    id: 'buyerType',
    accessorKey: 'buyerType',
    header: 'Type acheteur',
    cell: ({ row }) => row.getValue('buyerType') || '-',
  },
  {
    id: 'numberOfUnits',
    accessorKey: 'unitsCount',
    header: 'Unités',
    cell: ({ row }) => row.original.unitsCount ?? 1,
  },
  {
    id: 'budget',
    header: 'Budget',
    cell: ({ row }) => {
      const lead = row.original;
      return formatBudget(
        { min: lead.budgetMin ?? undefined, max: lead.budgetMax ?? undefined },
        lead.unitsCount ?? 1,
      );
    },
  },
  {
    id: 'offerAmount',
    accessorKey: 'offerAmount',
    header: 'Offre',
    cell: ({ row }) => {
      const lead = row.original;
      return lead.offerAmount ? formatAmount(lead.offerAmount) : '-';
    },
  },
  {
    id: 'nextPlannedActivity',
    accessorKey: 'nextPlannedActivity',
    header: 'Prochaine action',
    cell: ({ row }) => {
      const lead = row.original;
      return formatAppZoneDateTimeLabel(lead.nextPlannedActivity?.scheduledDate);
    },
  },
  {
    id: 'lossReason',
    header: 'Motif de perte',
    cell: ({ row }) => {
      const lead = row.original;
      return lead.pipelineStage === 'Perdu / Abandon' ? lead.lossReason || '-' : '-';
    },
  },
  {
    id: 'lossComment',
    header: 'Commentaire',
    cell: ({ row }) => {
      const lead = row.original;
      return lead.pipelineStage === 'Perdu / Abandon' ? lead.lossComment || '-' : '-';
    },
  },
];

export function LeadsListView() {
  const filters = useKanbanStore((state) => state.filters);
  const openLeadSidebar = useKanbanStore((state) => state.openLeadSidebar);
  const {
    leads,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isFetching,
  } = useInfiniteLeadsQuery({ pageSize: 20, filters });

  const filteredLeads = useMemo(() => {
    const [filtered] = applyFilters(
      [
        {
          id: 'new-leads',
          title: 'Liste',
          icon: 'fa-inbox',
          count: 0,
          gradientFrom: '',
          gradientTo: '',
          borderColor: '',
          textColor: '',
          leads,
        },
      ],
      filters,
    );

    return filtered?.leads ?? [];
  }, [filters, leads]);

  const listRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = listRef.current;
    const target = loadMoreRef.current;
    if (!root || !target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        if (hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { root, rootMargin: '200px', threshold: 0 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, filteredLeads.length]);

  const table = useReactTable({
    data: filteredLeads,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="p-8 overflow-hidden flex flex-col gap-4">
      <section
        ref={listRef}
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-1 lg:flex-row lg:space-y-0 lg:space-x-12"
      >
        <div className="space-y-4">
          <div className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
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
                  {isLoading && filteredLeads.length === 0 ? (
                    Array.from({ length: 20 }).map((_, rowIndex) => (
                      <TableRow key={`skeleton-${rowIndex}`} className="h-12 border-dark-border">
                        {columns.map((_, colIndex) => (
                          <TableCell key={`skeleton-${rowIndex}-${colIndex}`} className="p-4">
                            <Skeleton className="h-4 w-full" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && 'selected'}
                        className="group/row h-12 border-dark-border hover:bg-dark-bg/40 cursor-pointer"
                        onClick={() => openLeadSidebar(row.original)}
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
                        Aucun prospect trouvé.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
        <div ref={loadMoreRef} className="h-1 w-full" />
        {isLoading && (
          <div className="text-sm text-dark-text-secondary py-4">
            Chargement des prospects...
          </div>
        )}
        {isFetching && !isLoading && (
          <div className="text-xs text-dark-text-secondary py-4">
            Chargement...
          </div>
        )}
        {isFetchingNextPage && (
          <div className="text-sm text-dark-text-secondary py-4">
            Chargement...
          </div>
        )}
        {!hasNextPage && filteredLeads.length > 0 && (
          <div className="text-sm text-dark-text-secondary py-4">
            Tous les prospects sont chargés.
          </div>
        )}
      </section>
    </div>
  );
}

