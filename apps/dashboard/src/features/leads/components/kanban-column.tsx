import { useEffect, useMemo, useRef } from 'react';
import type { IconType } from 'react-icons';
import { Droppable } from '@hello-pangea/dnd';
import { useInView } from 'react-intersection-observer';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Skeleton } from '@workspace/ui/components/skeleton';
import {
  FaBan,
  FaCalendarCheck,
  FaClock,
  FaFileSignature,
  FaGavel,
  FaInbox,
  FaPlus,
  FaUserCheck,
} from 'react-icons/fa';
import type { KanbanColumn as KanbanColumnType } from '../schemas/kanban';
import { KanbanCard, KanbanCardClone } from './kanban-card';
import { useKanbanStore } from '../stores/kanban-store';
import { formatAmount } from '../utils/format-amount';
import { useInfiniteLeadsQuery, useLeadColumnTotalsQuery } from '@/hooks/api/query/use-leads';
import { applyFilters } from '../services/kanban';

const iconMap: Record<string, IconType> = {
  'fa-inbox': FaInbox,
  'fa-user-check': FaUserCheck,
  'fa-calendar-check': FaCalendarCheck,
  'fa-clock': FaClock,
  'fa-file-signature': FaFileSignature,
  'fa-gavel': FaGavel,
  'fa-ban': FaBan,
};

const countBgClassMap: Record<string, string> = {
  'text-blue-400': 'bg-blue-500/20',
  'text-cyan-400': 'bg-cyan-500/20',
  'text-purple-400': 'bg-purple-500/20',
  'text-orange-400': 'bg-orange-500/20',
  'text-green-400': 'bg-green-500/20',
  'text-teal-400': 'bg-teal-500/20',
  'text-rose-400': 'bg-rose-500/20',
};

const metricTextClassMap: Record<string, string> = {
  'text-blue-400': 'text-blue-300',
  'text-cyan-400': 'text-cyan-300',
  'text-purple-400': 'text-purple-300',
  'text-orange-400': 'text-orange-300',
  'text-green-400': 'text-green-300',
  'text-teal-400': 'text-teal-300',
  'text-rose-400': 'text-rose-300',
};


interface KanbanColumnProps {
  column: KanbanColumnType;
}

export function KanbanColumn({ column }: KanbanColumnProps) {
  const Icon = iconMap[column.icon] || FaInbox;
  const {
    draggedLead,
    draggedFromColumn,
    setCreateLeadDrawerOpen,
    setCreateLeadPipelineStage,
  } = useKanbanStore();
  const filters = useKanbanStore((state) => state.filters);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const {
    leads,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteLeadsQuery({
    pageSize: 20,
    pipelineStage: column.title,
    filters,
  });

  const { totals } = useLeadColumnTotalsQuery();

  const filteredColumn = useMemo(() => {
    const [result] = applyFilters(
      [
        {
          ...column,
          leads,
        },
      ],
      filters,
    );
    return result ?? { ...column, leads: [] };
  }, [column, filters, leads]);

  const filteredLeads = filteredColumn.leads;

  const rowVirtualizer = useVirtualizer({
    count: filteredLeads.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => 240,
    overscan: 6,
  });


  const [sentinelRef, inView] = useInView({
    threshold: 0,
    root: scrollContainerRef.current,
    rootMargin: '120px',
  });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView, isFetchingNextPage]);

  const columnTotals = useMemo(
    () => totals.find((total) => total.pipelineStage === column.title) ?? null,
    [totals, column.title],
  );
  const totalPotential = columnTotals?.potential ?? null;
  const totalSigned = columnTotals?.signed ?? null;
  const totalValue = columnTotals?.value ?? null;
  const totalCards = columnTotals?.totalCards ?? null;
  const isLostColumn = column.id === 'lost';


  const countBgClass = countBgClassMap[column.textColor] ?? 'bg-white/20';
  const metricTextClass = metricTextClassMap[column.textColor] ?? 'text-white';

  return (
    <div
      className="shrink-0 h-full min-w-[280px] max-w-[280px]"
      data-kanban-column-id={column.id}
    >
      <div className="flex h-full flex-col bg-dark-card rounded-xl border border-dark-border overflow-hidden">
        <div
          className={`bg-linear-to-r ${column.gradientFrom} ${column.gradientTo} border-b ${column.borderColor} p-4`}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg flex items-center">
              <Icon className={`${column.textColor} mr-2`} />
              {column.title}
            </h3>
            <span
              className={`px-2 py-1 rounded-full text-xs font-bold ${column.textColor} ${countBgClass}`}
            >
              {totalCards ?? filteredLeads.length}
            </span>
          </div>
          {/* Don't show potential for reserved and notary columns - only show "Signé" or "Valeur" */}
          {totalPotential != null && totalPotential > 0 && column.id !== 'reserved' && column.id !== 'notary' && !isLostColumn && (
            <div className={`text-sm ${metricTextClass}`}>
              Potentiel : <span className="font-bold">{formatAmount(totalPotential)}</span>
            </div>
          )}
          {/* Display "Valeur" for lost column (based on potential total) */}
          {totalPotential != null && totalPotential > 0 && isLostColumn && (
            <div className={`text-sm ${metricTextClass}`}>
              Valeur : <span className="font-bold">{formatAmount(totalPotential)}</span>
            </div>
          )}
          {/* Dynamically calculate and display "Signé" for reserved column */}
          {totalSigned != null && column.id === 'reserved' && (
            <div
              className={`text-sm ${
                column.textColor === 'text-green-400' ? 'text-green-300' : 'text-white'
              }`}
            >
              Signé : <span className="font-bold">{formatAmount(totalSigned)}</span>
            </div>
          )}
          {/* Dynamically calculate and display "Valeur" for notary column */}
          {totalValue != null && column.id === 'notary' && (
            <div
              className={`text-sm ${
                column.textColor === 'text-teal-400' ? 'text-teal-300' : 'text-white'
              }`}
            >
              Valeur : <span className="font-bold">{formatAmount(totalValue)}</span>
            </div>
          )}
        </div>

        <Droppable
          droppableId={column.id}
          type="lead"
          mode="virtual"
          renderClone={(provided, snapshot, rubric) => {
            const lead = filteredLeads[rubric.source.index];
            if (!lead) return null;
            return (
              <KanbanCardClone
                lead={lead}
                columnId={column.id}
                provided={provided}
                snapshot={snapshot}
              />
            );
          }}
        >
          {(provided, snapshot) => (
            <div
              ref={(node: HTMLDivElement | null) => {
                scrollContainerRef.current = node;
                provided.innerRef(node);
              }}
              {...provided.droppableProps}
              className={`flex min-h-0 flex-1 flex-col p-3 overflow-y-auto kanban-scrollbar ${
                draggedLead && draggedFromColumn !== column.id
                  ? 'bg-blue-500/5 border-2 border-dashed border-blue-500/30 rounded-lg'
                  : ''
              } ${
                snapshot.isDraggingOver ? 'bg-blue-500/5 border-2 border-dashed border-blue-500/30 rounded-lg' : ''
              }`}
            >
              {isLoading && filteredLeads.length === 0 ? (
                <div className="space-y-4 pb-6">
                  {Array.from({ length: 10 }).map((_, index) => (
                    <div key={index} className="rounded-lg border border-dark-border bg-dark-bg/40 p-4">
                      <Skeleton className="h-4 w-3/5" />
                      <div className="mt-4 space-y-2">
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-4/5" />
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Skeleton className="h-7 w-20" />
                        <Skeleton className="h-7 w-24" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="relative w-full"
                  style={{ height: rowVirtualizer.getTotalSize() }}
                >
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const lead = filteredLeads[virtualRow.index];
                    if (!lead) return null;
                    return (
                      <div
                        key={virtualRow.key}
                        ref={rowVirtualizer.measureElement}
                        data-index={virtualRow.index}
                        className="absolute left-0 top-0 w-full"
                        style={{
                          transform: `translateY(${virtualRow.start}px)`,
                        }}
                      >
                        <div className="pb-3">
                          <KanbanCard
                            lead={lead}
                            columnId={column.id}
                            index={virtualRow.index}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div ref={sentinelRef} className="h-1 w-full" />
              {isFetchingNextPage && (
                <div className="py-2 text-xs text-dark-text-secondary">
                  Chargement...
                </div>
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>

        {column.id !== 'lost' && (
          <div className="p-3 border-t border-dark-border">
            <button
              type="button"
              onClick={() => {
                setCreateLeadPipelineStage(column.title);
                setCreateLeadDrawerOpen(true);
              }}
              className={`w-full cursor-pointer bg-dark-bg border border-dashed py-2 rounded-lg text-sm transition-all ${column.textColor} ${column.borderColor}`}
            >
              <FaPlus className="mr-2 inline" />
              Ajouter un Prospect
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

