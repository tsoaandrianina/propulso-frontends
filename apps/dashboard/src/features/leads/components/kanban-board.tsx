import { DragDropContext, type DragStart, type DropResult, type DragUpdate } from '@hello-pangea/dnd';
import { useEffect, useRef, useState } from 'react';
import { KanbanColumn } from './kanban-column';
import { LeadLossDialog } from './lead-loss-dialog';
import { LeadOfferDialog } from './lead-offer-dialog';
import { useKanbanStore } from '../stores/kanban-store';
import type { KanbanColumnType } from '../schemas/kanban';
import { useMoveLeadMutation } from '@/hooks/api/query/use-leads';
import { useQueryClient } from '@tanstack/react-query';
import type { LeadsResponse } from '../services';
import type { InfiniteData } from '@tanstack/react-query';
import { handleServerError } from '@/lib/utils';
import { patchLeadOffer } from '../services';

export function KanbanBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const lastDestinationIdRef = useRef<KanbanColumnType | null>(null);
  const lastClientXRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lossDialogOpen, setLossDialogOpen] = useState(false);
  const [isLossSubmitting, setIsLossSubmitting] = useState(false);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);
  const [isOfferSubmitting, setIsOfferSubmitting] = useState(false);
  const filters = useKanbanStore((state) => state.filters);
  const [pendingMove, setPendingMove] = useState<{
    leadId: string;
    fromStage: string;
    toStage: string;
    destinationIndex: number;
    pageSize: number;
    leadLabel?: string | null;
  } | null>(null);
  const [pendingOfferMove, setPendingOfferMove] = useState<{
    leadId: string;
    fromStage: string;
    toStage: string;
    destinationIndex: number;
    pageSize: number;
    leadLabel?: string | null;
    typologies?: string[] | null;
    minPrice?: number | null;
    maxPrice?: number | null;
  } | null>(null);
  const {
    columns,
    setDraggedLead,
  } = useKanbanStore();
  const queryClient = useQueryClient();
  const moveLeadMutation = useMoveLeadMutation();
  const pageSize = 20;

  const handleDragStart = (start: DragStart) => {
    const sourceColumnId = start.source.droppableId as KanbanColumnType;
    const sourceColumn = columns.find((column) => column.id === sourceColumnId);
    const lead = sourceColumn
      ? getLeadFromCache(sourceColumn.title, start.draggableId)
      : null;
    if (lead) {
      setDraggedLead(lead, sourceColumnId);
    }
    setIsDragging(true);
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    const sourceColumnId = source.droppableId as KanbanColumnType;

    if (!destination) {
      setDraggedLead(null, null);
      return;
    }

    const destinationColumnId = destination.droppableId as KanbanColumnType;

    const sourceColumn = columns.find((column) => column.id === sourceColumnId);
    const destinationColumn = columns.find((column) => column.id === destinationColumnId);

    if (!sourceColumn || !destinationColumn) {
      setDraggedLead(null, null);
      setIsDragging(false);
      return;
    }

    if (source.index === destination.index && sourceColumnId === destinationColumnId) {
      setDraggedLead(null, null);
      setIsDragging(false);
      return;
    }

    if (destinationColumnId === 'option' && sourceColumnId !== 'option') {
      const lead = getLeadFromCache(sourceColumn.title, draggableId);
      const leadLabel = lead
        ? [lead.customer?.firstName, lead.customer?.lastName].filter(Boolean).join(' ')
        : null;
      setPendingOfferMove({
        leadId: draggableId,
        fromStage: sourceColumn.title,
        toStage: destinationColumn.title,
        destinationIndex: destination.index,
        pageSize,
        leadLabel: leadLabel && leadLabel.trim() ? leadLabel : null,
        typologies: lead?.typologies ?? null,
        minPrice: lead?.budgetMin ?? null,
        maxPrice: lead?.budgetMax ?? null,
      });
      setOfferDialogOpen(true);
      setDraggedLead(null, null);
      setIsDragging(false);
      return;
    }

    if (destinationColumnId === 'lost' && sourceColumnId !== 'lost') {
      const lead = getLeadFromCache(sourceColumn.title, draggableId);
      const leadLabel = lead
        ? [lead.customer?.firstName, lead.customer?.lastName].filter(Boolean).join(' ')
        : null;
      setPendingMove({
        leadId: draggableId,
        fromStage: sourceColumn.title,
        toStage: destinationColumn.title,
        destinationIndex: destination.index,
        pageSize,
        leadLabel: leadLabel && leadLabel.trim() ? leadLabel : null,
      });
      setLossDialogOpen(true);
      setDraggedLead(null, null);
      setIsDragging(false);
      return;
    }

    moveLeadMutation.mutate({
      leadId: draggableId,
      fromStage: sourceColumn.title,
      toStage: destinationColumn.title,
      destinationIndex: destination.index,
      pageSize,
      filters,
    });

    setDraggedLead(null, null);
    setIsDragging(false);
  };

  const getLeadFromCache = (pipelineStage: string, leadId: string) => {
    const data = queryClient.getQueryData<InfiniteData<LeadsResponse>>([
      'leads-infinite',
      pageSize,
      pipelineStage,
      filters.source ?? null,
      filters.urgentOnly ?? false,
      filters.myLeadsOnly ?? false,
    ]);
    return data?.pages.flatMap((page) => page.data).find((lead) => String(lead.id) === leadId) ?? null;
  };

  const handleDragUpdate = (update: DragUpdate) => {
    const destinationId = update.destination?.droppableId as KanbanColumnType | undefined;
    if (!destinationId || destinationId === lastDestinationIdRef.current) return;

    const container = boardRef.current;
    if (!container) return;

    const target = container.querySelector(
      `[data-kanban-column-id="${destinationId}"]`,
    ) as HTMLElement | null;
    if (target) {
      target.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
      lastDestinationIdRef.current = destinationId;
    }
  };

  useEffect(() => {
    if (!isDragging) return;

    const container = boardRef.current;
    if (!container) return;

    const threshold = 80;
    const maxSpeed = 16;
    let rafId = 0;

    const handleMouseMove = (event: MouseEvent) => {
      lastClientXRef.current = event.clientX;
    };

    const tick = () => {
      if (!container || !isDragging) return;
      const clientX = lastClientXRef.current;
      if (clientX != null) {
        const rect = container.getBoundingClientRect();
        const leftDistance = clientX - rect.left;
        const rightDistance = rect.right - clientX;

        if (leftDistance < threshold) {
          const speed = Math.min(maxSpeed, Math.ceil((threshold - leftDistance) / 4));
          container.scrollLeft -= speed;
        } else if (rightDistance < threshold) {
          const speed = Math.min(maxSpeed, Math.ceil((threshold - rightDistance) / 4));
          container.scrollLeft += speed;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.cancelAnimationFrame(rafId);
      lastClientXRef.current = null;
    };
  }, [isDragging]);

  return (
    <>
      <DragDropContext
        onDragStart={handleDragStart}
        onDragUpdate={handleDragUpdate}
        onDragEnd={handleDragEnd}
      >
        <main className="flex flex-1 min-h-0 flex-col p-6 no-scrollbar pb-6">
          <div
            ref={boardRef}
            className="flex flex-1 min-h-0 w-full items-stretch space-x-4 overflow-x-auto overflow-y-hidden"
          >
            {columns.map((column) => (
              <KanbanColumn key={column.id} column={column} />
            ))}
          </div>
        </main>
      </DragDropContext>
      <LeadLossDialog
        open={lossDialogOpen}
        onOpenChange={(open) => {
          if (isLossSubmitting) return;
          setLossDialogOpen(open);
          if (!open) {
            setPendingMove(null);
          }
        }}
        leadLabel={pendingMove?.leadLabel ?? null}
        onConfirm={async ({ lossReason, lossComment }) => {
          if (!pendingMove) return;
          setIsLossSubmitting(true);
          try {
            await moveLeadMutation.mutateAsync({
              leadId: pendingMove.leadId,
              fromStage: pendingMove.fromStage,
              toStage: pendingMove.toStage,
              destinationIndex: pendingMove.destinationIndex,
              pageSize: pendingMove.pageSize,
              filters,
              lossReason,
              lossComment,
            });
            setPendingMove(null);
            setLossDialogOpen(false);
          } catch (error) {
            handleServerError(error);
          } finally {
            setIsLossSubmitting(false);
          }
        }}
      />
      <LeadOfferDialog
        open={offerDialogOpen}
        onOpenChange={(open) => {
          if (isOfferSubmitting) return;
          setOfferDialogOpen(open);
          if (!open) {
            setPendingOfferMove(null);
          }
        }}
        leadLabel={pendingOfferMove?.leadLabel ?? null}
        typologies={pendingOfferMove?.typologies ?? null}
        minPrice={pendingOfferMove?.minPrice ?? null}
        maxPrice={pendingOfferMove?.maxPrice ?? null}
        onConfirm={async ({ apartmentIds, expiredAt, depositAmount }) => {
          if (!pendingOfferMove) return;
          setIsOfferSubmitting(true);
          try {
            await moveLeadMutation.mutateAsync({
              leadId: pendingOfferMove.leadId,
              fromStage: pendingOfferMove.fromStage,
              toStage: pendingOfferMove.toStage,
              destinationIndex: pendingOfferMove.destinationIndex,
              pageSize: pendingOfferMove.pageSize,
              filters,
            });
            await patchLeadOffer(Number(pendingOfferMove.leadId), {
              apartmentIds,
              expiredAt,
              depositAmount,
            });
            queryClient.invalidateQueries({ queryKey: ['leads'] });
            queryClient.invalidateQueries({ queryKey: ['leads-infinite'] });
            queryClient.invalidateQueries({ queryKey: ['leads-column-totals'] });
            queryClient.invalidateQueries({ queryKey: ['lead', Number(pendingOfferMove.leadId)] });
            setPendingOfferMove(null);
            setOfferDialogOpen(false);
          } catch (error) {
            handleServerError(error);
          } finally {
            setIsOfferSubmitting(false);
          }
        }}
      />
    </>
  );
}

