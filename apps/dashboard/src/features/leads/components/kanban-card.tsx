import { useEffect, useMemo, useState } from 'react';
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaFire,
  FaCalendarCheck,
} from 'react-icons/fa';
import type { DraggableProvided, DraggableStateSnapshot } from '@hello-pangea/dnd';
import { Draggable } from '@hello-pangea/dnd';
import type { KanbanColumnType } from '../schemas/kanban';
import styles from './kanban.module.css';
import { useKanbanStore } from '../stores/kanban-store';
import { isLeadStagnant } from '../utils/lead-stagnation';
import { formatBudget, formatAmount } from '../utils/format-amount';
import { useOptionCountdown } from '../hooks/use-option-countdown';
import type { LeadResponse } from '../schemas';
import { isLeadHot } from '../utils/lead-hot';
import { isBefore } from 'date-fns';
import { formatAppZoneWeekdayLabel } from '@/lib/date-time';

interface KanbanCardProps {
  lead: LeadResponse;
  columnId: KanbanColumnType;
  index: number;
}

interface KanbanCardCloneProps {
  lead: LeadResponse;
  columnId: KanbanColumnType;
  provided: DraggableProvided;
  snapshot: DraggableStateSnapshot;
}

const getCardClassName = (isDragging: boolean, isStagnant: boolean) =>
  `${styles.leadCard} bg-dark-bg border border-dark-border rounded-lg p-4 cursor-pointer transition-all ${
    isDragging ? 'opacity-50' : isStagnant ? 'opacity-70' : 'hover:border-blue-500/50'
  }`;

const KanbanCardContent = ({
  lead,
  columnId,
  isStagnant,
  isHot,
}: {
  lead: LeadResponse;
  columnId: KanbanColumnType;
  isStagnant: boolean;
  isHot: boolean;
}) => {
  const isOptionColumn = columnId === 'option';
  const showAcceptedOfferLabel = columnId === 'option' || columnId === 'reserved' || columnId === 'notary';

  const leadLabel = useMemo(() => {
    const firstName = lead.customer?.firstName?.trim();
    const lastName = lead.customer?.lastName?.trim();
    if (firstName || lastName) {
      return [firstName, lastName].filter(Boolean).join(' ');
    }
    if (lead.id != null) return `Lead #${lead.id}`;
    return 'Lead';
  }, [lead.customer?.firstName, lead.customer?.lastName, lead.id]);

  const leadBudget = useMemo(
    () => ({
      min: lead.budgetMin ?? undefined,
      max: lead.budgetMax ?? undefined,
    }),
    [lead.budgetMin, lead.budgetMax],
  );

  const leadSource = lead.source ?? '-';
  const leadType = lead.buyerType ?? '-';
  const leadStatus = lead.status ?? '-';
  const searchType =
    lead.typologies && lead.typologies.length > 0
      ? lead.typologies.join(' / ')
      : null;

  const nextPlannedActivity = lead.nextPlannedActivity;
  const nextActivityText = nextPlannedActivity
    ? `${nextPlannedActivity.activityType ?? 'Activité'}`
    : 'Aucune action planifiée';
  const nextActivityDate = nextPlannedActivity?.scheduledDate ?? null;
  const nextActivityDateValue =
    typeof nextActivityDate === 'string' ? new Date(nextActivityDate) : null;
  const nextActivityDateLabel =
    nextActivityDate && typeof nextActivityDate === 'string'
      ? formatAppZoneWeekdayLabel(nextActivityDate)
      : nextActivityDate;
  const isActivityOverdue =
    nextActivityDateValue && !Number.isNaN(nextActivityDateValue.getTime())
      ? isBefore(nextActivityDateValue, new Date())
      : false;

  const optionCountdown = useOptionCountdown(
    isOptionColumn ? lead.currentOffer?.expiredAt ?? undefined : undefined,
  );

  const getStatusColor = (type: string) => {
    switch (type) {
      case 'Acquéreur':
        return 'bg-purple-500/20 text-purple-400';
      case 'Investisseur':
        return 'bg-blue-500/20 text-blue-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-dark-border text-xs font-semibold text-white">
            {leadLabel.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-sm truncate max-w-[160px]">{leadLabel}</div>
            <div className="text-xs text-dark-text-secondary">De : {leadSource}</div>
          </div>
        </div>
        {isHot && (
          <span
            className={`${styles.hotPulse} bg-red-500/20 text-red-400 p-1 rounded text-xs font-medium flex items-center`}
            aria-label="Chaud"
            title="Chaud"
          >
            <FaFire />
          </span>
        )}
        {!isHot && leadStatus === 'Contrat signé' && (
          <span
            className="bg-green-500/20 text-green-400 p-1 rounded text-xs font-medium flex items-center"
            aria-label="Signé"
            title="Signé"
          >
            <FaCheckCircle />
          </span>
        )}
        {isStagnant && (
          <span
            className="bg-gray-500/20 text-gray-400 p-1 rounded text-xs font-medium flex items-center"
            aria-label="Inactif"
            title="Inactif"
          >
            <FaExclamationTriangle />
          </span>
        )}
      </div>

      <div className="flex items-center space-x-2 mb-3">
        <span className={`${getStatusColor(leadType)} px-2 py-1 rounded text-xs`}>{leadType}</span>
        <span
          className={`${
            leadStatus === 'Qualifié' || leadStatus === 'Pré-approuvé'
              ? 'bg-green-500/20 text-green-400'
              : leadStatus === 'Premier contact'
                ? 'bg-orange-500/20 text-orange-400'
                : leadStatus === 'Visite virtuelle' || leadStatus === 'Visite chantier'
                  ? 'bg-purple-500/20 text-purple-400'
                  : leadStatus === 'Option 48h' || leadStatus === 'Offre faite'
                    ? 'bg-orange-500/20 text-orange-400'
                    : leadStatus === 'Contrat signé' || leadStatus === 'Dépôt reçu'
                      ? 'bg-green-500/20 text-green-400'
                      : leadStatus === 'Accord banque' || leadStatus === 'Procédure notaire'
                        ? 'bg-teal-500/20 text-teal-400'
                        : leadStatus === 'Analyse des besoins'
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'bg-gray-500/20 text-gray-400'
          } px-2 py-1 rounded text-xs`}
        >
          {leadStatus}
        </span>
      </div>

      <div className="bg-dark-card rounded p-3 mb-3 text-xs space-y-1">
        {searchType && (
          <div className="flex items-center justify-between">
            <span className="text-dark-text-secondary">Recherche :</span>
            <span className="font-medium text-purple-400">{searchType}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-dark-text-secondary">Unités :</span>
          <span className="font-medium">{lead.unitsCount ?? 1}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-dark-text-secondary">Budget :</span>
          <span className="font-medium text-green-400">{formatBudget(leadBudget)}</span>
        </div>
        {lead.offerAmount != null && (
          <div className="flex items-center justify-between">
            <span className="text-dark-text-secondary">
              {showAcceptedOfferLabel ? 'Offre acceptée :' : 'Offre :'}
            </span>
            <span className="font-medium text-orange-400">{formatAmount(lead.offerAmount)}</span>
          </div>
        )}
        {lead.currentOffer?.apartmentIds && lead.currentOffer.apartmentIds.length > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-dark-text-secondary">Lots :</span>
            <span className="font-medium text-blue-400">{lead.currentOffer.apartmentIds.length}</span>
          </div>
        )}
      </div>

      <div
        className={`flex items-center border rounded p-2 text-xs ${
          isActivityOverdue
            ? 'bg-red-500/10 border-red-500/30 text-red-300'
            : nextPlannedActivity
              ? 'bg-orange-500/10 border-orange-500/30 text-orange-300'
              : 'bg-gray-500/10 border-gray-500/30 text-gray-300'
        }`}
      >
        <FaCalendarCheck className="mr-1 inline" />
        <span>
          {nextActivityText}
          {nextActivityDateLabel ? ` • ${nextActivityDateLabel}` : ''}
        </span>
      </div>

      {isOptionColumn && optionCountdown && (
        <div
          className={`flex items-center border rounded p-2 text-xs ${
            optionCountdown.isExpired
              ? 'bg-red-500/10 border-red-500/30 text-red-300'
              : 'bg-orange-500/10 border-orange-500/30 text-orange-300'
          }`}
        >
          <FaExclamationTriangle className="text-orange-400 mr-1 inline" />
          <span>{optionCountdown.text}</span>
        </div>
      )}
    </>
  );
};

export function KanbanCard({ lead, columnId, index }: KanbanCardProps) {
  const { draggedLead, openLeadSidebar } = useKanbanStore();
  const isStagnant = isLeadStagnant(lead.updatedAt ?? lead.createdAt ?? undefined);
  const isHot = isLeadHot(lead);
  const [hasDragged, setHasDragged] = useState(false);
  const isDraggingLead = draggedLead?.id === lead.id;

  useEffect(() => {
    if (isDraggingLead) {
      setHasDragged(true);
      return;
    }
    if (hasDragged) {
      const timeout = setTimeout(() => setHasDragged(false), 100);
      return () => clearTimeout(timeout);
    }
  }, [isDraggingLead, hasDragged]);

  const handleCardClick = (e: React.MouseEvent, isDragging: boolean) => {
    if (hasDragged || isDragging || (e.target as HTMLElement).closest('button, a')) {
      setHasDragged(false);
      return;
    }
    e.stopPropagation();
    openLeadSidebar(lead);
  };

  return (
    <Draggable draggableId={String(lead.id ?? index)} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={(event) => handleCardClick(event, snapshot.isDragging)}
          className={getCardClassName(snapshot.isDragging, isStagnant)}
          style={provided.draggableProps.style}
        >
          <KanbanCardContent
            lead={lead}
            columnId={columnId}
            isStagnant={isStagnant}
            isHot={isHot}
          />
        </div>
      )}
    </Draggable>
  );
}

export function KanbanCardClone({ lead, columnId, provided, snapshot }: KanbanCardCloneProps) {
  const isStagnant = isLeadStagnant(lead.updatedAt ?? lead.createdAt ?? undefined);
  const isHot = isLeadHot(lead);

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      className={getCardClassName(snapshot.isDragging, isStagnant)}
      style={provided.draggableProps.style}
    >
      <KanbanCardContent lead={lead} columnId={columnId} isStagnant={isStagnant} isHot={isHot} />
    </div>
  );
}
