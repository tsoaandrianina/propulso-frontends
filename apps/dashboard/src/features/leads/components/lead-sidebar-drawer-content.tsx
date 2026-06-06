import { cn } from '@workspace/ui/lib/utils';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { Checkbox } from '@workspace/ui/components/checkbox';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@workspace/ui/components/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { LeadResponse } from '../schemas';
import {
  formatAppZoneDateTimeLabel,
  formatAppZoneDateTimeValue,
  parseApiDateToAppZoneDate,
} from '@/lib/date-time';
import { DatePicker, DateTimePicker24h } from '@workspace/ui/components/date';
import { MultiSelect } from '@workspace/ui/components/multi-select';
import { ApartmentMultiSelect } from './apartment-multi-select';
import { MoneyInput } from '@workspace/ui/components/money-input';
import { ConfirmDialog } from '@workspace/ui/components/confirm-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select';
import {
  FaCalendarAlt,
  FaChevronDown,
  FaEllipsisH,
  FaEnvelope,
  FaPaperPlane,
  FaPhone,
  FaStickyNote,
  FaTasks,
} from 'react-icons/fa';
import { FaXmark } from 'react-icons/fa6';
import { toast } from 'sonner';
import { Skeleton } from '@workspace/ui/components/skeleton';
import { useLeadQuery } from '@/hooks/api/query/use-leads';
import { useTypologiesQuery } from '@/hooks/api/query/use-typologies';
import { useApartmentsQuery } from '@/hooks/api/query/use-apartments';
import { TaskDialog } from './task-dialog';
import { NoteDialog } from './note-dialog';
import { EmailConnectDialog } from './email-connect-dialog';
import { useMailboxIntegrationStatus } from '@/hooks/api/query/use-mailbox-integration-status';
import { MAILBOX_OAUTH_LINKED_EVENT } from '@/lib/mailbox-oauth-bridge';
import { LeadMailDialog } from './lead-mail-dialog';
import { LeadVoiceCallDialog } from './lead-voice-call-dialog';
import { voiceCallStatusLabel } from '@/features/leads/utils/voice-call-status-label';
import { useLeadVoiceCalls } from '@/hooks/api/query/use-lead-voice-calls';
import {
  usePatchLeadActivity,
  usePatchLeadCustomer,
  usePatchLeadDetails,
  usePatchLeadFinancingStatus,
  usePatchLeadOffer,
  usePatchLeadArchive,
  useDeleteLead,
  useGenerateOfferLink,
} from '@/hooks/api/mutation/use-lead';

interface LeadSidebarDrawerContentProps {
  lead: LeadResponse | null;
  className?: string;
  onClose?: () => void;
}

interface SectionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  headerAction?: ReactNode;
}

interface SummaryItemProps {
  label: string;
  value: ReactNode;
}

interface EditableFieldProps {
  label: string;
  value: string;
  editable?: boolean;
  onCommit?: (value: string) => void;
}

interface SelectFieldOption {
  label: string;
  value: string;
}

interface SelectFieldProps {
  label: string;
  value: string;
  options: SelectFieldOption[];
  onChange: (value: string) => void;
}

interface DateFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  businessOnly?: boolean;
}

interface MoneyFieldProps {
  label: string;
  value: number | null | undefined;
  onChange: (value: number | null) => void;
}

interface TypologyFieldProps {
  selected: string[];
  options: { label: string; value: string }[];
  onChange: (value: string[]) => void;
}
const formatDateTime = (value: string | null | undefined) =>
  formatAppZoneDateTimeLabel(value ?? undefined);

const formatName = (lead: LeadResponse | null) => {
  if (!lead) return 'Lead';
  const first = lead.customer?.firstName?.trim();
  const last = lead.customer?.lastName?.trim();
  const name = [first, last].filter(Boolean).join(' ');
  if (name) return name;
  if (lead.id != null) return `Lead #${lead.id}`;
  return 'Lead';
};

const getInitials = (value: string) => {
  const normalized = value.trim();
  if (!normalized) return 'LD';
  return normalized
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((segment) => segment[0]?.toUpperCase())
    .join('');
};

const SummaryItem = ({ label, value }: SummaryItemProps) => {
  const displayValue = value == null || value === '' ? '-' : value;
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-dark-text-secondary">{label}</span>
      <span className="font-medium text-white">{displayValue}</span>
    </div>
  );
};

const EditableField = ({ label, value, editable = true, onCommit }: EditableFieldProps) => {
  const [localValue, setLocalValue] = useState(value);
  useEffect(() => {
    setLocalValue(value);
  }, [value]);
  const displayValue = localValue.trim() === '' ? '-' : localValue;
  return (
    <div className="group space-y-1 text-xs">
      <div className="text-dark-text-secondary">{label}</div>
      <div className="relative">
        <div
          className={`font-medium text-white transition-opacity pb-2 ${
            editable ? 'group-hover:opacity-0 group-focus-within:opacity-0' : ''
          }`}
        >
          {displayValue}
        </div>
        {editable && (
          <input
            type="text"
            value={localValue}
            onChange={(event) => setLocalValue(event.target.value)}
            onBlur={() => {
              const nextValue = localValue.trim() === '' ? '' : localValue;
              if (onCommit && nextValue !== value) {
                onCommit(nextValue);
              }
            }}
            placeholder={label}
            className="absolute inset-0 w-full bg-transparent font-medium text-white outline-none border-b border-white/30 pb-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto"
          />
        )}
      </div>
    </div>
  );
};

const parseDateValue = (value: string) => parseApiDateToAppZoneDate(value);

const formatDateValue = (value: Date) => formatAppZoneDateTimeValue(value);

const SelectField = ({ label, value, options, onChange }: SelectFieldProps) => (
  <div className="space-y-1 text-xs">
    <div className="text-dark-text-secondary">{label}</div>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger size="sm" className="w-full border-dark-border bg-dark-bg text-white">
        <SelectValue placeholder="Sélectionner" />
      </SelectTrigger>
      <SelectContent className="bg-dark-bg text-white border-dark-border">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

const DateField = ({ label, value, onChange, businessOnly }: DateFieldProps) => {
  const parsedDate = parseDateValue(value);
  return (
    <div className="space-y-1 text-xs">
      <div className="text-dark-text-secondary">{label}</div>
      <DateTimePicker24h
        value={parsedDate}
        onChange={(date) => {
          onChange(date ? formatDateValue(date) : '');
        }}
        className="w-full border-dark-border bg-dark-bg text-white"
        placeholder="Sélectionner une date et heure"
        businessOnly={businessOnly}
      />
    </div>
  );
};

const MoneyField = ({ label, value, onChange }: MoneyFieldProps) => (
  <div className="space-y-1 text-xs">
    <div className="text-dark-text-secondary">{label}</div>
    <MoneyInput value={value ?? null} onValueChange={onChange} />
  </div>
);

const TypologyField = ({ selected, options, onChange }: TypologyFieldProps) => (
  <div className="space-y-1 text-xs">
    <div className="text-dark-text-secondary">Typologies</div>
    <MultiSelect
      options={options}
      defaultValue={selected}
      onValueChange={onChange}
      placeholder="Sélectionner des typologies"
      clearLabel="Effacer"
      closeLabel="Fermer"
      className="border-dark-border bg-dark-bg text-white"
      popoverClassName="bg-dark-bg text-white border border-dark-border"
      badgeAnimation="none"
      closeOnSelect={false}
      hideSelectAll
      searchable
      resetOnDefaultValueChange
    />
  </div>
);

const CheckboxField = ({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => (
  <label className="flex items-center gap-2 text-xs text-white">
    <Checkbox
      checked={checked}
      onCheckedChange={(value) => onCheckedChange(value === true)}
      className="border-dark-border bg-dark-bg/40"
    />
    <span>{label}</span>
  </label>
);

const SuggestedApartmentsSection = ({
  typologies,
  budgetMin,
  budgetMax,
}: {
  typologies: string[];
  budgetMin: number | null | undefined;
  budgetMax: number | null | undefined;
}) => {
  const hasFilters = typologies.length > 0 || budgetMin != null || budgetMax != null;

  const { total, isFetching } = useApartmentsQuery({
    pageSize: 1,
    typologies: typologies.length > 0 ? typologies : null,
    minPrice: budgetMin ?? null,
    maxPrice: budgetMax ?? null,
    status: 'AVAILABLE',
  });

  if (!hasFilters) {
    return (
      <div className="rounded-md border border-dashed border-white/10 px-3 py-2 text-xs text-dark-text-secondary">
        Renseignez le budget ou les typologies pour voir les appartements correspondants.
      </div>
    );
  }

  if (isFetching) {
    return <Skeleton className="h-10 w-full rounded-md" />;
  }

  return (
    <div className="flex items-center justify-between rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5">
      <span className="text-xs font-medium text-emerald-300">Appartements disponibles</span>
      <span className="text-lg font-bold text-emerald-400">{total}</span>
    </div>
  );
};

const toOptionalValue = (value: string) => {
  const trimmed = value.trim();
  return trimmed === '' ? undefined : value;
};

const BankabilityScoreBadge = ({
  score,
  level,
}: {
  score: number | null;
  level: string | null;
}) => {
  if (score == null || level == null) {
    return (
      <div className="rounded-md border border-dashed border-white/10 px-3 py-2 text-xs text-dark-text-secondary">
        Renseignez les revenus et le budget pour calculer le score.
      </div>
    );
  }

  const config = {
    HIGH: { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', label: 'Élevé' },
    MEDIUM: { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', label: 'Moyen' },
    LOW: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Faible' },
  }[level] ?? { color: 'bg-white/10 text-white border-white/20', label: level };

  return (
    <div className={cn('flex items-center justify-between rounded-md border px-3 py-2', config.color)}>
      <div className="space-y-0.5">
        <div className="text-[10px] uppercase tracking-wider opacity-80">Score de bankabilité</div>
        <div className="text-sm font-semibold">{config.label}</div>
      </div>
      <div className="text-2xl font-bold">{score}<span className="text-xs font-normal opacity-60">/100</span></div>
    </div>
  );
};

const LeadSidebarSection = ({
  title,
  children,
  defaultOpen = true,
  headerAction,
}: SectionProps) => (
  <Collapsible defaultOpen={defaultOpen} className="rounded-lg border border-dark-border bg-dark-card">
    <CollapsibleTrigger asChild>
      <button
        type="button"
        className="group/section flex w-full items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-white"
      >
        <div className="flex items-center gap-2">
          <FaChevronDown className="h-3.5 w-3.5 text-dark-text-secondary transition-transform duration-200 group-data-[state=open]/section:rotate-180" />
          <span>{title}</span>
        </div>
        {headerAction}
      </button>
    </CollapsibleTrigger>
    <CollapsibleContent className="space-y-2 px-4 pb-4 pt-1 text-sm text-dark-text-secondary">
      {children}
    </CollapsibleContent>
  </Collapsible>
);

const QuickActionButton = ({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
}) => (
  <Button
    type="button"
    variant="outline"
    size="sm"
    className="h-auto w-full flex-col gap-1 border-dark-border bg-dark-bg/40 py-2 text-xs text-white hover:bg-dark-bg"
    onClick={onClick}
  >
    {icon}
    <span>{label}</span>
  </Button>
);

export function LeadSidebarContent({
  lead,
  className,
  onClose,
}: LeadSidebarDrawerContentProps) {
  const { data: leadDetails } = useLeadQuery(lead?.id ?? null);
  const patchCustomer = usePatchLeadCustomer(lead?.id ?? null);
  const patchActivity = usePatchLeadActivity(lead?.id ?? null);
  const patchOffer = usePatchLeadOffer(lead?.id ?? null);
  const generateOfferLink = useGenerateOfferLink(lead?.id ?? null);
  const patchFinancing = usePatchLeadFinancingStatus(lead?.id ?? null);
  const patchLeadDetails = usePatchLeadDetails(lead?.id ?? null);
  const patchLeadArchive = usePatchLeadArchive(lead?.id ?? null);
  const deleteLead = useDeleteLead();
  const { data: typologyData } = useTypologiesQuery();
  const activeLead = leadDetails ?? lead;
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [emailConnectDialogOpen, setEmailConnectDialogOpen] = useState(false);
  const [leadMailDialogOpen, setLeadMailDialogOpen] = useState(false);
  const { data: mailboxStatus } = useMailboxIntegrationStatus();
  const { data: voiceCalls } = useLeadVoiceCalls(activeLead?.id ?? null);
  const [voiceCallDialogOpen, setVoiceCallDialogOpen] = useState(false);
  const openMailAfterOAuthLeadIdRef = useRef<number | null>(null);
  openMailAfterOAuthLeadIdRef.current = activeLead?.id ?? null;

  useEffect(() => {
    const onMailboxLinked = () => {
      setEmailConnectDialogOpen(false);
      if (openMailAfterOAuthLeadIdRef.current != null) {
        setLeadMailDialogOpen(true);
      }
    };
    window.addEventListener(MAILBOX_OAUTH_LINKED_EVENT, onMailboxLinked);
    return () => window.removeEventListener(MAILBOX_OAUTH_LINKED_EVENT, onMailboxLinked);
  }, []);

  const typologyOptions = useMemo(
    () =>
      (typologyData ?? []).map((typology) => ({
        label: typology.code,
        value: typology.code,
      })),
    [typologyData],
  );
  const activityTypeOptions = [
    { label: 'Email', value: 'Email' },
    { label: 'Appel téléphonique', value: 'Appel téléphonique' },
    { label: 'Visite', value: 'Visite' },
    { label: 'Banque', value: 'Banque' },
    { label: 'Notaire', value: 'Notaire' },
    { label: 'Négociation', value: 'Négociation' },
  ];
  const activityStatusOptions = [
    { label: 'Planifiée', value: 'Planifiée' },
    { label: 'Terminée', value: 'Terminée' },
    { label: 'Annulée', value: 'Annulée' },
  ];
  const offerStatusOptions = [
    { label: 'En cours', value: 'En cours' },
    { label: 'Accepté', value: 'Accepté' },
    { label: 'Rejeté', value: 'Rejeté' },
    { label: 'Expiré', value: 'Expiré' },
    { label: 'Annulé', value: 'Annulé' },
    { label: 'Terminé', value: 'Terminé' },
  ];
  const pipelineStageOptions = [
    { label: 'Nouveaux prospects', value: 'Nouveaux prospects' },
    { label: 'Qualifiés', value: 'Qualifiés' },
    { label: 'Visite planifiée', value: 'Visite planifiée' },
    { label: 'Option / Offre', value: 'Option / Offre' },
    { label: 'Réservés', value: 'Réservés' },
    { label: 'Notaire / Financement', value: 'Notaire / Financement' },
    { label: 'Perdu / Abandon', value: 'Perdu / Abandon' },
  ];
  const statusOptions = [
    { label: 'Premier contact', value: 'Premier contact' },
    { label: 'Qualifié', value: 'Qualifié' },
    { label: 'Pré-approuvé', value: 'Pré-approuvé' },
    { label: 'Visite virtuelle', value: 'Visite virtuelle' },
    { label: 'Visite chantier', value: 'Visite chantier' },
    { label: 'Option 48h', value: 'Option 48h' },
    { label: 'Offre faite', value: 'Offre faite' },
    { label: 'Contrat signé', value: 'Contrat signé' },
    { label: 'Dépôt reçu', value: 'Dépôt reçu' },
    { label: 'Accord banque', value: 'Accord banque' },
    { label: 'Procédure notaire', value: 'Procédure notaire' },
    { label: 'Analyse des besoins', value: 'Analyse des besoins' },
  ];
  const buyerTypeOptions = [
    { label: 'Acquéreur', value: 'Acquéreur' },
    { label: 'Investisseur', value: 'Investisseur' },
  ];
  const sourceOptions = [
    { label: 'Site web', value: 'Site web' },
    { label: 'Recommandation', value: 'Recommandation' },
    { label: 'Google Ads', value: 'Google Ads' },
    { label: 'Réseaux sociaux', value: 'Réseaux sociaux' },
    { label: 'Prospection', value: 'Prospection' },
  ];
  const contractTypeOptions = [
    { label: 'CDI', value: 'CDI' },
    { label: 'CDD', value: 'CDD' },
    { label: 'Intérim', value: 'INTERIM' },
    { label: 'Indépendant', value: 'SELF_EMPLOYED' },
    { label: 'Fonctionnaire', value: 'CIVIL_SERVANT' },
    { label: 'Retraité', value: 'RETIRED' },
    { label: 'Autre', value: 'OTHER' },
  ];
  const leadName = formatName(activeLead);
  const initials = getInitials(leadName);
  const offerApartments = activeLead?.currentOffer?.apartmentIds ?? [];

  return (
    <div
      className={cn(
        'flex h-full min-h-0 w-full flex-col overflow-hidden bg-dark-bg text-white',
        className,
      )}
    >
      <div className="border-b border-white/10 pb-4 pt-5 text-left">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dark-border text-sm font-semibold text-white">
              {initials}
            </div>
            <div className="space-y-1">
            <div className="text-xl font-semibold">{leadName}</div>
              <div className="text-xs text-dark-text-secondary">
                {activeLead?.customer?.email || 'email non renseigné'}
              </div>
              <div className="text-xs text-dark-text-secondary">
                {activeLead?.customer?.phone || 'téléphone non renseigné'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-dark-border bg-dark-bg/40 text-white hover:bg-dark-bg"
                >
                  Actions
                  <FaEllipsisH className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {activeLead?.archived ? (
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      if (!activeLead?.id) return;
                      patchLeadArchive.mutate({ archived: false });
                    }}
                  >
                    Désarchiver
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      if (!activeLead?.id) return;
                      patchLeadArchive.mutate({ archived: true });
                    }}
                  >
                    Archiver
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onSelect={(event) => {
                    event.preventDefault();
                    if (!activeLead?.id) return;
                    setDeleteDialogOpen(true);
                  }}
                >
                  Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-dark-text-secondary hover:text-white"
              onClick={onClose}
            >
              <FaXmark className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="outline" className="border-dark-border text-white">
            {activeLead?.pipelineStage || 'Pipeline'}
          </Badge>
          <Badge variant="outline" className="border-dark-border text-white">
            {activeLead?.status || 'Statut'}
          </Badge>
          <Badge variant="outline" className="border-dark-border text-white">
            {activeLead?.buyerType || 'Type'}
          </Badge>
          <Badge variant="outline" className="border-dark-border text-white">
            {activeLead?.source || 'Source'}
          </Badge>
        </div>
        <button
          type="button"
          className="mt-3 text-xs font-medium text-blue-300 transition-colors hover:text-blue-200"
        >
          Afficher la fiche d&apos;informations
        </button>
      </div>
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer le lead"
        desc="Cette action supprimera définitivement ce lead. Elle est irréversible."
        confirmText={deleteLead.isPending ? 'Suppression...' : 'Supprimer'}
        cancelBtnText="Annuler"
        destructive
        isLoading={deleteLead.isPending}
        handleConfirm={() => {
          if (!activeLead?.id) return;
          deleteLead.mutate(activeLead.id, {
            onSuccess: () => {
              setDeleteDialogOpen(false);
              onClose?.();
            },
          });
        }}
      />

      <div className="grid grid-cols-4 gap-2 border-b border-white/10 px-4 py-3">
        <QuickActionButton
          icon={<FaStickyNote />}
          label="Note"
          onClick={() => setNoteDialogOpen(true)}
        />
        <QuickActionButton
          icon={<FaEnvelope />}
          label="E-mail"
          onClick={() => {
            if (mailboxStatus?.linked) {
              setLeadMailDialogOpen(true);
            } else {
              setEmailConnectDialogOpen(true);
            }
          }}
        />
        <QuickActionButton
          icon={<FaPhone />}
          label="Appel"
          onClick={() => {
            const phone = activeLead?.customer?.phone?.trim();
            if (!phone) {
              toast.error("Aucun numéro de téléphone renseigné.");
              return;
            }
            setVoiceCallDialogOpen(true);
          }}
        />
        <QuickActionButton
          icon={<FaTasks />}
          label="Tâche"
          onClick={() => setTaskDialogOpen(true)}
        />
      </div>

      <div className="flex-1 min-h-0 space-y-3 overflow-y-auto px-4 pb-6 pt-4 scrollbar-thin">
        <LeadSidebarSection title="Résumé du lead" defaultOpen>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <SelectField
                label="Pipeline"
                value={activeLead?.pipelineStage || ''}
                options={pipelineStageOptions}
                onChange={(value) => patchLeadDetails.mutate({ pipelineStage: value })}
              />
              <SelectField
                label="Statut"
                value={activeLead?.status || ''}
                options={statusOptions}
                onChange={(value) => patchLeadDetails.mutate({ status: value })}
              />
              <SelectField
                label="Type"
                value={activeLead?.buyerType || ''}
                options={buyerTypeOptions}
                onChange={(value) => patchLeadDetails.mutate({ buyerType: value })}
              />
              <SelectField
                label="Source"
                value={activeLead?.source || ''}
                options={sourceOptions}
                onChange={(value) => patchLeadDetails.mutate({ source: value })}
              />
            </div>
            <EditableField
              label="Unités"
              value={activeLead?.unitsCount != null ? String(activeLead.unitsCount) : ''}
              onCommit={(value) => {
                const parsed = Number.parseInt(value, 10);
                if (!Number.isNaN(parsed)) {
                  patchLeadDetails.mutate({ unitsCount: parsed });
                }
              }}
            />
            <MoneyField
              label="Budget min"
              value={activeLead?.budgetMin}
              onChange={(value) => {
                if (value !== undefined && value !== null && value < 0) return;
                if (value !== undefined && value !== null && activeLead?.budgetMax !== undefined && activeLead.budgetMax !== null && value > activeLead.budgetMax) return;
                patchLeadDetails.mutate({ budgetMin: value ?? undefined });
              }}
            />
            <MoneyField
              label="Budget max"
              value={activeLead?.budgetMax}
              onChange={(value) => {
                if (value !== undefined && value !== null && value < 0) return;
                if (value !== undefined && value !== null && activeLead?.budgetMin !== undefined && activeLead.budgetMin !== null && value < activeLead.budgetMin) return;
                patchLeadDetails.mutate({ budgetMax: value ?? undefined });
              }}
            />
            <MoneyField
              label="Offre"
              value={activeLead?.offerAmount}
              onChange={(value) => patchLeadDetails.mutate({ offerAmount: value ?? undefined })}
            />
            <TypologyField
              selected={activeLead?.typologies ?? []}
              options={typologyOptions}
              onChange={(value) => patchLeadDetails.mutate({ typologies: value })}
            />
            <SummaryItem label="Prochaine action" value={activeLead?.nextPlannedActivity?.activityType || '-'} />
          </div>
        </LeadSidebarSection>

        <LeadSidebarSection title="À propos du client">
          <div className="space-y-3">
            <EditableField
              label="Prénom"
              value={activeLead?.customer?.firstName || ''}
              onCommit={(value) => patchCustomer.mutate({ firstName: value })}
            />
            <EditableField
              label="Nom"
              value={activeLead?.customer?.lastName || ''}
              onCommit={(value) => patchCustomer.mutate({ lastName: value })}
            />
            <EditableField
              label="E-mail"
              value={activeLead?.customer?.email || ''}
              onCommit={(value) => patchCustomer.mutate({ email: value })}
            />
            <EditableField
              label="Numéro de téléphone"
              value={activeLead?.customer?.phone || ''}
              onCommit={(value) => patchCustomer.mutate({ phone: value })}
            />
            <EditableField label="Créé le" value={formatDateTime(activeLead?.createdAt)} editable={false} />
            <EditableField
              label="Dernière activité"
              value={formatDateTime(activeLead?.updatedAt)}
              editable={false}
            />
          </div>
        </LeadSidebarSection>

        <LeadSidebarSection title="Offre & unités">
          <div className="space-y-3">
            <SuggestedApartmentsSection
              typologies={activeLead?.typologies ?? []}
              budgetMin={activeLead?.budgetMin}
              budgetMax={activeLead?.budgetMax}
            />
            <SelectField
              label="Offre en cours"
              value={activeLead?.currentOffer?.status || ''}
              options={offerStatusOptions}
              onChange={(value) => patchOffer.mutate({ status: value })}
            />
            <div className="space-y-1 text-xs">
              <div className="text-dark-text-secondary">Lots</div>
              <ApartmentMultiSelect
                selectedIds={offerApartments}
                onChangeIds={(ids) => patchOffer.mutate({ apartmentIds: ids })}
                typologies={activeLead?.typologies ?? null}
                minPrice={activeLead?.budgetMin ?? null}
                maxPrice={activeLead?.budgetMax ?? null}
                status="AVAILABLE"
              />
            </div>
            <EditableField
              label="Dépôt de garantie"
              value={activeLead?.currentOffer?.depositAmount != null ? String(activeLead.currentOffer.depositAmount) : ''}
              onCommit={(value) => {
                const parsed = value.trim() === '' ? undefined : Number(value);
                if (parsed === undefined || (!Number.isNaN(parsed) && parsed >= 0)) {
                  patchOffer.mutate({ depositAmount: parsed });
                }
              }}
            />
            <div className="space-y-1 text-xs">
              <div className="text-dark-text-secondary">Expiration</div>
              <DatePicker
                value={activeLead?.currentOffer?.expiredAt ? new Date(activeLead.currentOffer.expiredAt + 'T00:00:00') : undefined}
                onChange={(date) => {
                  if (date) {
                    const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                    patchOffer.mutate({ expiredAt: formatted });
                  }
                }}
                className="w-full border-dark-border bg-dark-bg text-white"
                placeholder="Sélectionner une date"
                disabledDays={{ before: new Date() }}
              />
            </div>
            <EditableField
              label="Notes"
              value={activeLead?.currentOffer?.notes || ''}
              onCommit={(value) => patchOffer.mutate({ notes: toOptionalValue(value) })}
            />
            {activeLead?.currentOffer?.apartmentIds?.length ? (
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2 border-dark-border text-xs text-white hover:bg-dark-border"
                disabled={generateOfferLink.isPending}
                onClick={() => {
                  generateOfferLink.mutate(undefined, {
                    onSuccess: () => {
                      toast.success('Lien envoyé au client par email');
                    },
                    onError: () => {
                      toast.error("Impossible d'envoyer le lien");
                    },
                  });
                }}
              >
                <FaPaperPlane className="h-3 w-3" />
                {generateOfferLink.isPending ? 'Envoi...' : "Envoyer l'offre au client"}
              </Button>
            ) : null}
          </div>
        </LeadSidebarSection>

        <LeadSidebarSection title="Financement">
          <div className="space-y-3">
            <BankabilityScoreBadge
              score={activeLead?.financingStatus?.bankabilityScore ?? null}
              level={activeLead?.financingStatus?.bankabilityLevel ?? null}
            />
            <MoneyField
              label="Revenus mensuels nets"
              value={activeLead?.financingStatus?.monthlyIncome ?? null}
              onChange={(value) => patchFinancing.mutate({ monthlyIncome: value ?? undefined })}
            />
            <MoneyField
              label="Charges mensuelles"
              value={activeLead?.financingStatus?.monthlyExpenses ?? null}
              onChange={(value) => patchFinancing.mutate({ monthlyExpenses: value ?? undefined })}
            />
            <MoneyField
              label="Apport personnel"
              value={activeLead?.financingStatus?.personalContribution ?? null}
              onChange={(value) => patchFinancing.mutate({ personalContribution: value ?? undefined })}
            />
            <SelectField
              label="Type de contrat"
              value={activeLead?.financingStatus?.contractType || ''}
              options={contractTypeOptions}
              onChange={(value) => patchFinancing.mutate({ contractType: value })}
            />
            <CheckboxField
              label="Documents reçus"
              checked={!!activeLead?.financingStatus?.documentsReceived}
              onCheckedChange={(checked) => patchFinancing.mutate({ documentsReceived: checked })}
            />
            <CheckboxField
              label="Accord banque"
              checked={!!activeLead?.financingStatus?.bankApproved}
              onCheckedChange={(checked) => patchFinancing.mutate({ bankApproved: checked })}
            />
            <EditableField
              label="Notes"
              value={activeLead?.financingStatus?.notes || ''}
              onCommit={(value) => patchFinancing.mutate({ notes: toOptionalValue(value) })}
            />
          </div>
        </LeadSidebarSection>

        <LeadSidebarSection title="Appels récents" defaultOpen={false}>
          {!voiceCalls?.length ? (
            <div className="px-3 py-2 text-xs text-dark-text-secondary">Aucun appel enregistré.</div>
          ) : (
            <div className="space-y-2">
              {voiceCalls.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2 text-xs last:border-b-0 last:pb-0"
                >
                  <span className="text-dark-text-secondary">
                    {formatDateTime(c.createdAt)}
                  </span>
                  <span className="font-medium text-white">{voiceCallStatusLabel(c.status)}</span>
                  <span className="text-dark-text-secondary">
                    {c.durationSeconds != null && c.durationSeconds > 0
                      ? `${Math.floor(c.durationSeconds / 60)}:${String(c.durationSeconds % 60).padStart(2, '0')}`
                      : '—'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </LeadSidebarSection>

        <LeadSidebarSection title="Activité épinglée" defaultOpen={false}>
          <div className="rounded-md border border-dashed border-white/10 px-3 py-2 text-xs text-dark-text-secondary">
            Aucune activité épinglée.
          </div>
        </LeadSidebarSection>

        <LeadSidebarSection title="Activités récentes" defaultOpen={false}>
          <div className="flex items-center gap-2 text-xs text-dark-text-secondary">
            <FaCalendarAlt />
            <span>
              Dernière mise à jour : {formatDateTime(activeLead?.updatedAt)}
            </span>
          </div>
        </LeadSidebarSection>

        <LeadSidebarSection title="Activités à venir" defaultOpen={false}>
          <div className="space-y-3">
            <SelectField
              label="Type d'activité"
              value={activeLead?.nextPlannedActivity?.activityType || ''}
              options={activityTypeOptions}
              onChange={(value) => patchActivity.mutate({ activityType: value })}
            />
            <SelectField
              label="Statut"
              value={activeLead?.nextPlannedActivity?.activityStatus || ''}
              options={activityStatusOptions}
              onChange={(value) => patchActivity.mutate({ activityStatus: value })}
            />
            <DateField
              label="Date planifiée"
              value={activeLead?.nextPlannedActivity?.scheduledDate || ''}
              onChange={(value) => patchActivity.mutate({ scheduledDate: value })}
              businessOnly
            />
            <EditableField
              label="Notes"
              value={activeLead?.nextPlannedActivity?.notes || ''}
              onCommit={(value) => patchActivity.mutate({ notes: toOptionalValue(value) })}
            />
          </div>
        </LeadSidebarSection>

      </div>
      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        leadId={activeLead?.id ?? null}
      />
      <NoteDialog
        open={noteDialogOpen}
        onOpenChange={setNoteDialogOpen}
        leadId={activeLead?.id ?? null}
        leadName={leadName}
      />
      <EmailConnectDialog
        open={emailConnectDialogOpen}
        onOpenChange={setEmailConnectDialogOpen}
        onManualConnectSuccess={() => setLeadMailDialogOpen(true)}
      />
      <LeadMailDialog
        open={leadMailDialogOpen}
        onOpenChange={setLeadMailDialogOpen}
        leadId={activeLead?.id ?? null}
        leadName={leadName}
        leadEmail={activeLead?.customer?.email ?? null}
      />
      <LeadVoiceCallDialog
        open={voiceCallDialogOpen}
        onOpenChange={setVoiceCallDialogOpen}
        leadId={activeLead?.id ?? null}
        customerName={leadName}
        phoneDisplay={activeLead?.customer?.phone?.trim() ?? ''}
      />
    </div>
  );
}
