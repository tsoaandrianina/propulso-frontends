import { format, parse, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { FaTrashRestore } from 'react-icons/fa';
import { Button } from '@workspace/ui/components/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu';
import {
  FaArrowDown,
  FaArrowUp,
  FaCheck,
  FaEllipsisV,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaEye,
  FaMapMarkerAlt,
} from 'react-icons/fa';
import { FaGlobe } from 'react-icons/fa6';
import { PROGRAM_WEB_URL } from '@/constants';
import { formatEuros } from '@/utils/format-money';
import { usePrograms } from '../context/programs-context';
import { useFinancialStatus } from '../hooks/use-financial-status';
import { useRestoreProgram } from '@/hooks/api/mutation/use-program';
import { useProgramImage } from '../services/media';
import type { Program } from '../schemas';

type HealthScore = 'A' | 'B' | 'C';
type ProgramStatusKey = 'under_construction' | 'on_sale' | 'pre_launch';
type HealthStatus = 'healthy' | 'warning' | 'critical';
type ConstructionPhase = {
  name: string;
  icon: string;
  status: 'completed' | 'current' | 'pending' | 'blocked';
};

const STATUS_LABELS: Record<ProgramStatusKey, string> = {
  under_construction: 'En Construction',
  on_sale: 'Commercialisation',
  pre_launch: 'Pré-lancement',
};

const BUILD_PHASES = ['Permis', 'Fondations', 'Structure', 'Finitions', 'Livraison'] as const;

const resolveStatusKey = (status?: string | null): ProgramStatusKey => {
  if (!status) return 'under_construction';
  const normalized = status.toLowerCase();
  if (
    normalized.includes('pre_launch') ||
    normalized.includes('pré') ||
    normalized.includes('pre') ||
    normalized.includes('lancement')
  ) {
    return 'pre_launch';
  }
  if (normalized.includes('on_sale') || normalized.includes('vente')) {
    return 'on_sale';
  }
  if (normalized.includes('construction')) {
    return 'under_construction';
  }
  return 'under_construction';
};

const formatDelivery = (value?: string | null) => {
  if (!value) return '—';
  const trimmed = value.trim();
  try {
    const date = trimmed.includes('/')
      ? parse(trimmed, 'dd/MM/yyyy', new Date())
      : new Date(trimmed);
    return format(date, 'dd MMMM yyyy', { locale: fr });
  } catch {
    return trimmed;
  }
};

const formatPercent = (value?: number | null) => {
  if (value === null || value === undefined) return '—';
  return `${new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(value)}%`;
};

const buildLocation = (city?: string | null, country?: string | null) => {
  const parts = [city, country].filter(Boolean);
  return parts.length ? parts.join(', ') : '—';
};

const buildConstructionPhases = (currentPhase?: string | null): ConstructionPhase[] => {
  if (!currentPhase) {
    return BUILD_PHASES.map((name) => ({ name, icon: '', status: 'pending' }));
  }
  const normalized = currentPhase.toLowerCase();
  const activeIndex = BUILD_PHASES.findIndex((phase) =>
    normalized.includes(phase.toLowerCase()),
  );
  return BUILD_PHASES.map((name, index) => {
    if (activeIndex === -1) return { name, icon: '', status: 'pending' };
    if (index < activeIndex) return { name, icon: '', status: 'completed' };
    if (index === activeIndex) return { name, icon: '', status: 'current' };
    return { name, icon: '', status: 'pending' };
  });
};

const getStatusLabel = (status: ProgramStatusKey) => STATUS_LABELS[status];

const getStatusColor = (status: ProgramStatusKey, programId?: number) => {
  // Central Plaza a un statut orange au lieu de bleu
  if (programId === 4 && status === 'under_construction') {
    return 'bg-orange-500/20 text-orange-400';
  }
  switch (status) {
    case 'under_construction':
      return 'bg-blue-500/20 text-blue-400';
    case 'on_sale':
      return 'bg-green-500/20 text-green-400';
    case 'pre_launch':
      return 'bg-cyan-500/20 text-cyan-400';
    default:
      return 'bg-blue-500/20 text-blue-400';
  }
};

const getPhaseInfo = (constructionPhases: ConstructionPhase[], healthStatus: HealthStatus) => {
  // Chercher d'abord une phase current, puis blocked
  const currentPhase = constructionPhases.find(
    (phase) => phase.status === 'current' || phase.status === 'blocked',
  );
  if (currentPhase) {
    if (currentPhase.name === 'Structure') {
      return { name: 'Travaux Structure', detail: 'Étage 12/18' };
    }
    if (currentPhase.name === 'Finitions') {
      return { name: 'Finitions', detail: '85% terminé' };
    }
    if (currentPhase.name === 'Permis') {
      if (currentPhase.status === 'blocked' || healthStatus === 'critical') {
        return { name: 'Permis', detail: 'Recours en cours' };
      }
      return { name: 'Permis', detail: 'Approbation en cours' };
    }
    return { name: currentPhase.name, detail: '' };
  }
  return { name: '', detail: '' };
};

const getStockColor = (
  percentage: number,
  status: ProgramStatusKey,
  healthStatus: HealthStatus,
) => {
  if (status === 'pre_launch') return 'text-cyan-400';
  if (percentage >= 60) return 'text-green-400';
  if (percentage >= 40) return 'text-orange-400';
  if (healthStatus === 'critical') return 'text-red-400';
  if (percentage >= 8) return 'text-cyan-400';
  return 'text-red-400';
};

const getProgressGradient = (
  percentage: number,
  status: ProgramStatusKey,
) => {
  if (status === 'pre_launch') return 'from-cyan-500 to-blue-500';
  if (percentage >= 60) return 'from-green-500 to-blue-500';
  if (percentage >= 40) return 'from-orange-500 to-red-500';
  return 'from-red-500 to-red-600';
};

const getAlertIcon = (alert?: string, healthStatus?: HealthStatus) => {
  if (!alert) {
    return (
      <div className="bg-green-500/20 text-green-400 w-8 h-8 rounded-full flex items-center justify-center mx-auto">
        <FaCheck className="text-sm" />
      </div>
    );
  }
  if (healthStatus === 'critical') {
    return (
      <div className="bg-red-500/20 text-red-400 w-8 h-8 rounded-full flex items-center justify-center mx-auto">
        <FaExclamationCircle className="text-sm" />
      </div>
    );
  }
  return (
    <div className="bg-orange-500/20 text-orange-400 w-8 h-8 rounded-full flex items-center justify-center mx-auto">
      <FaExclamationTriangle className="text-sm" />
    </div>
  );
};

const getActionButtonColor = (healthScore: HealthScore) => {
  if (healthScore === 'C') {
    return 'bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white';
  }
  if (healthScore === 'B') {
    return 'bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white';
  }
  return 'bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white';
};


interface ProgramItemProps {
  program: Program;
  isDeleted?: boolean;
}

const ProgramItem: React.FC<ProgramItemProps> = ({ program, isDeleted }) => {
  const navigate = useNavigate();
  const { setOpen, setCurrentRow } = usePrograms();
  const { mutate: restore, isPending: isRestoring } = useRestoreProgram();
  const { showFinancialStatus, canToggleFinancialStatus } = useFinancialStatus();
  const statusKey = resolveStatusKey(program.status);
  const totalUnits = program.totalUnits ?? 0;
  const soldUnits = program.soldUnits ?? 0;
  const soldPercentage =
    totalUnits > 0 ? Math.round((soldUnits / totalUnits) * 100) : 0;
  const healthStatus: HealthStatus = program.healthStatus ?? 'healthy';
  const healthScore: HealthScore =
    healthStatus === 'critical' ? 'C' : healthStatus === 'warning' ? 'B' : 'A';
  const constructionPhases = buildConstructionPhases(program.constructionPhase);
  const phaseInfo = getPhaseInfo(constructionPhases, healthStatus);
  const remainingUnits = totalUnits - soldUnits;
  const stockColor = getStockColor(soldPercentage, statusKey, healthStatus);
  const progressGradient = getProgressGradient(soldPercentage, statusKey);
  const deliveryDate = formatDelivery(program.delivery);
  const location = buildLocation(program.city, program.country);
  const coverImage = useProgramImage(program.coverImage);
  const averagePricePerSqm =
    program.averagePricePerSqm !== null && program.averagePricePerSqm !== undefined
      ? `${new Intl.NumberFormat('fr-FR', {
        maximumFractionDigits: 0,
      }).format(program.averagePricePerSqm)}€/m²`
      : '—';
  const priceVariationDirection =
    program.averagePricePerSqmChangeDirection ?? 'up';
  const priceVariation =
    program.averagePricePerSqmChangePercentage !== null &&
      program.averagePricePerSqmChangePercentage !== undefined
      ? `${priceVariationDirection === 'down' ? '-' : '+'}${new Intl.NumberFormat(
        'fr-FR',
        {
          maximumFractionDigits: 0,
        },
      ).format(Math.abs(program.averagePricePerSqmChangePercentage))}%`
      : '—';
  const priceVariationColor =
    priceVariationDirection === 'down' ? 'text-red-400' : 'text-green-400';
  const revenueText = formatEuros(program.revenue);
  const marginValue = (program as Program & { margin?: number | null }).margin;
  const marginText = formatPercent(marginValue);
  const maskedText = '—';
  const shouldMask = canToggleFinancialStatus && !showFinancialStatus;
  const revenueDisplay = shouldMask ? maskedText : revenueText;
  const marginDisplay = shouldMask ? maskedText : marginText;
  const alert = undefined;

  return (
    <tr className="hover:bg-dark-bg transition-colors group">
      {/* Projet */}
      <td className="p-4">
        <div className="flex items-center space-x-3">
          <img
            src={
              coverImage ||
              'https://storage.googleapis.com/uxpilot-auth.appspot.com/fee7aa24a2-5788b0556f8fa5c89f98.png'
            }
            alt={program.name}
            className="w-12 h-12 rounded-lg object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src =
                'https://storage.googleapis.com/uxpilot-auth.appspot.com/fee7aa24a2-5788b0556f8fa5c89f98.png';
            }}
          />
          <div>
            <div className="font-semibold text-dark-text-primary">
              {program.name}
            </div>
            <div className="text-xs text-dark-text-secondary flex items-center space-x-2">
              <span className="flex items-center">
                <FaMapMarkerAlt className="text-blue-400 mr-1" />
                {location}
              </span>
              <span>•</span>
              <span>{deliveryDate}</span>
            </div>
          </div>
        </div>
      </td>

      {/* Statut */}
      <td className="p-4">
        <span
          className={`${getStatusColor(statusKey, program.id!)} px-3 py-1 rounded-full text-xs font-medium`}
        >
          {getStatusLabel(statusKey)}
        </span>
      </td>

      {/* Phase */}
      <td className="p-4">
        <div className="text-sm text-white font-medium">
          {phaseInfo.name}
        </div>
        <div
          className={`text-xs ${phaseInfo.detail === 'Recours en cours'
              ? 'text-red-400'
              : 'text-dark-text-secondary'
            }`}
        >
          {phaseInfo.detail}
        </div>
      </td>

      {/* Stock */}
      <td className="p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className={`${stockColor} font-medium`}>
              {soldUnits} {statusKey === 'pre_launch' ? 'Réservés' : 'Vendus'}
            </span>
            <span className="text-dark-text-secondary">
              {remainingUnits} Restants
            </span>
          </div>
          <div className="w-full bg-dark-border rounded-full h-1.5">
            <div
              className={`bg-linear-to-r ${progressGradient} h-1.5 rounded-full`}
              style={{ width: `${soldPercentage}%` }}
            ></div>
          </div>
          <div className="text-xs text-dark-text-secondary">
            {soldPercentage}% {statusKey === 'pre_launch' ? 'réservés' : 'vendus'}
          </div>
        </div>
      </td>

      {/* Prix Moy./m² */}
      <td className="p-4">
        <div className="text-sm font-bold text-white">
          {averagePricePerSqm}
        </div>
        <div className={`flex items-center text-xs ${priceVariationColor}`}>
          {priceVariation.includes('+') ? (
            <FaArrowUp className="mr-1" />
          ) : priceVariation.includes('-') ? (
            <FaArrowDown className="mr-1" />
          ) : null}
          {priceVariation}
        </div>
      </td>

      {/* Chiffre d'Affaires */}
      <td className="p-4">
        <div className="text-sm font-bold text-blue-400">{revenueDisplay}</div>
      </td>

      {/* Marge */}
      <td className="p-4">
        <div
          className={`text-sm font-bold ${shouldMask ? 'text-dark-text-secondary' : 'text-emerald-400'
            }`}
        >
          {marginDisplay}
        </div>
      </td>

      {/* Alertes / Supprimé le */}
      <td className="p-4 text-center">
        {isDeleted ? (
          program.deletedAt ? (
            <span className="text-xs text-red-400">
              {format(parseISO(program.deletedAt), 'd MMM yyyy', { locale: fr })}
            </span>
          ) : '—'
        ) : (
          getAlertIcon(alert, healthStatus)
        )}
      </td>

      {/* Actions */}
      <td className="p-4">
        <div className="relative flex items-center justify-center space-x-2">
          {isDeleted ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className="bg-green-600/20 hover:bg-green-600 text-green-400 hover:text-white w-8 h-8 rounded-lg flex items-center justify-center transition-all disabled:opacity-60"
                  disabled={isRestoring}
                  onClick={() => restore(program.id)}
                >
                  <FaTrashRestore className="text-xs" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-green-600 text-white **:data-[slot=tooltip-arrow]:bg-green-600 **:data-[slot=tooltip-arrow]:fill-green-600">
                Restaurer
              </TooltipContent>
            </Tooltip>
          ) : (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className={`${getActionButtonColor(healthScore)} w-8 h-8 rounded-lg flex items-center justify-center transition-all`}
                    onClick={() => {
                      if (!program.id) return;
                      navigate({
                        to: healthScore === 'C' ? '/programs/$id/problems' : '/programs/$id',
                        params: { id: program.id },
                      });
                    }}
                  >
                    {healthScore === 'C' ? (
                      <FaExclamationTriangle className="text-xs" />
                    ) : (
                      <FaEye className="text-xs" />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className={`${healthScore === 'C'
                    ? 'bg-red-600 text-white **:data-[slot=tooltip-arrow]:bg-red-600 **:data-[slot=tooltip-arrow]:fill-red-600'
                    : healthScore === 'B'
                      ? 'bg-emerald-600 text-white **:data-[slot=tooltip-arrow]:bg-emerald-600 **:data-[slot=tooltip-arrow]:fill-emerald-600'
                      : 'bg-blue-600 text-white **:data-[slot=tooltip-arrow]:bg-blue-600 **:data-[slot=tooltip-arrow]:fill-blue-600'
                  }`}
                >
                  {healthScore === 'C' ? 'Voir problèmes' : 'Voir détails'}
                </TooltipContent>
              </Tooltip>
              {program.totalUnits > 0 && program.slug ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={`${PROGRAM_WEB_URL}/${program.slug}`}
                      className="bg-purple-600/20 hover:bg-purple-600 text-purple-400 hover:text-white w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FaGlobe className="text-xs" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="bg-purple-600 text-white **:data-[slot=tooltip-arrow]:bg-purple-600 **:data-[slot=tooltip-arrow]:fill-purple-600">
                    Voir modèle 360°
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex">
                      <button className="bg-purple-600/20 text-purple-400/60 opacity-50 w-8 h-8 rounded-lg flex items-center justify-center transition-all" disabled>
                        <FaGlobe className="text-xs" />
                      </button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="bg-gray-600 text-white **:data-[slot=tooltip-arrow]:bg-gray-600 **:data-[slot=tooltip-arrow]:fill-gray-600">
                    Modèle 360° indisponible
                  </TooltipContent>
                </Tooltip>
              )}
              <DropdownMenu modal={false}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="bg-dark-border hover:bg-gray-700 text-dark-text-secondary hover:text-white h-8 w-8 p-0">
                        <FaEllipsisV className="text-xs" />
                        <span className="sr-only">Ouvrir le menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent side="top">Actions</TooltipContent>
                </Tooltip>
                <DropdownMenuContent align="end" className="w-[160px]">
                  <DropdownMenuItem onClick={() => { setCurrentRow(program); setOpen('edit'); }}>
                    Modifier
                    <DropdownMenuShortcut><IconEdit size={16} /></DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => { setCurrentRow(program); setOpen('delete'); }} className="text-red-500!">
                    Supprimer
                    <DropdownMenuShortcut><IconTrash size={16} /></DropdownMenuShortcut>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

interface ProgramsListProps {
  programs: Program[];
  isDeleted?: boolean;
}

const ProgramsList: React.FC<ProgramsListProps> = ({ programs, isDeleted }) => {
  return (
    <section className="bg-dark-card rounded-xl border border-dark-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-border bg-dark-bg">
              <th className="text-left p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                Projet
              </th>
              <th className="text-left p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                Statut
              </th>
              <th className="text-left p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                Phase
              </th>
              <th className="text-left p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                Stock
              </th>
              <th className="text-left p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                Prix Moy./m²
              </th>
              <th className="text-left p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                Chiffre d&apos;Affaires
              </th>
              <th className="text-left p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                Marge
              </th>
              {isDeleted ? (
                <th className="text-center p-4 text-xs font-semibold text-red-400 uppercase tracking-wider">
                  Supprimé le
                </th>
              ) : (
                <th className="text-center p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                  Alertes
                </th>
              )}
              <th className="text-center p-4 text-xs font-semibold text-dark-text-secondary uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-border">
            {programs.map((program) => (
              <ProgramItem key={program.id} program={program} isDeleted={isDeleted} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ProgramsList;
