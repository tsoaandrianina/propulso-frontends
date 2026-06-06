import { format, parse, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  FaArrowDown,
  FaArrowUp,
  FaBuilding,
  FaCalendar,
  FaChartLine,
  FaCheck,
  FaCircle,
  FaEllipsisV,
  FaExclamation,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaEye,
  FaHardHat,
  FaKey,
  FaLayerGroup,
  FaMapMarkerAlt,
  FaPaintRoller,
  FaQuestionCircle,
  FaUser,
} from 'react-icons/fa';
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
import { useProgramImage } from '../services/media';
import { formatCurrency } from '../utils/format';
import type { Program } from '../schemas';
import React from 'react';
import { FaFileSignature, FaGlobe, FaHouse } from 'react-icons/fa6';
import { useNavigate } from '@tanstack/react-router';
import { PROGRAM_WEB_URL } from '@/constants';
import { usePrograms } from '../context/programs-context';
import { useFinancialStatus } from '../hooks/use-financial-status';
import { useRestoreProgram } from '@/hooks/api/mutation/use-program';
type ProgramStatusKey = 'under_construction' | 'on_sale' | 'pre_launch';

type UnitMix = {
  type: string;
  remaining: number;
  color: string;
};

type ConstructionPhase = {
  name: string;
  icon: string;
  status: 'completed' | 'current' | 'pending' | 'blocked';
};

type ProgramCreator = Program['createdBy'];

const STATUS_LABELS: Record<ProgramStatusKey, string> = {
  under_construction: 'En Construction',
  on_sale: 'Commercialisation',
  pre_launch: 'Pré-lancement',
};

const UNIT_MIX_COLORS = ['blue', 'purple', 'cyan', 'orange', 'red'] as const;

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

const buildUnitMix = (remainingByTypology?: Record<string, number> | null): UnitMix[] => {
  if (!remainingByTypology) return [];
  return Object.entries(remainingByTypology).map(([type, remaining], index) => ({
    type,
    remaining,
    color: UNIT_MIX_COLORS[index % UNIT_MIX_COLORS.length],
  }));
};

const BUILD_PHASES = ['Permis', 'Fondations', 'Structure', 'Finitions', 'Livraison'] as const;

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

const ProgramCard: React.FC<{ program: Program; isDeleted?: boolean }> = ({ program, isDeleted }) => {
  const { setOpen, setCurrentRow } = usePrograms();
  const { mutate: restore, isPending: isRestoring } = useRestoreProgram();
  const { showFinancialStatus, canToggleFinancialStatus } = useFinancialStatus();
  const navigate = useNavigate();
  const statusKey = resolveStatusKey(program.status);
  const totalUnits = program.totalUnits ?? 0;
  const soldUnits = program.soldUnits ?? 0;
  const soldPercentage =
    totalUnits > 0 ? Math.round((soldUnits / totalUnits) * 100) : 0;
  const healthStatus: 'healthy' | 'warning' | 'critical' =
    program.healthStatus ?? 'healthy';
  const healthScore =
    healthStatus === 'critical' ? 'C' : healthStatus === 'warning' ? 'B' : 'A';
  const location = buildLocation(program.city, program.country);
  const deliveryDate = formatDelivery(program.delivery);
  const revenueText = formatCurrency(program.revenue);
  const coverImage = useProgramImage(program.coverImage);
  const unitMix = buildUnitMix(program.remainingByTypology ?? null);
  const constructionPhases = buildConstructionPhases(program.constructionPhase);
  const salesTarget = 70;
  const marginValue = (program as Program & { margin?: number | null }).margin;
  const marginText = formatPercent(marginValue);
  const marginTrend = 0;
  const alert = undefined;
  const shouldMask = canToggleFinancialStatus && !showFinancialStatus;
  const maskedText = '—';
  const revenueDisplay = shouldMask ? maskedText : revenueText;
  const marginDisplay = shouldMask ? maskedText : marginText;

  // Central Plaza a un statut orange au lieu de bleu
  const getStatusColor = () => {
    if (program.id === 4 && statusKey === 'under_construction') {
      return 'bg-orange-500';
    }
    switch (statusKey) {
      case 'under_construction':
        return 'bg-blue-500';
      case 'on_sale':
        return 'bg-green-500';
      case 'pre_launch':
        return 'bg-cyan-500';
      default:
        return 'bg-blue-500';
    }
  };

  const healthScoreColors = {
    A: 'bg-green-500',
    B: 'bg-yellow-500',
    C: 'bg-red-500',
  } as const;

  const healthStatusColors = {
    healthy: 'bg-green-500/20 text-green-400',
    warning: 'bg-orange-500/20 text-orange-400',
    critical: 'bg-red-500/20 text-red-400',
  } as const;

  const healthStatusLabels = {
    healthy: 'Sain',
    warning: 'À Risque',
    critical: 'Critique',
  } as const;

  const getPhaseColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'current':
        return 'bg-linear-to-br from-blue-500 to-blue-600 animate-pulse';
      case 'blocked':
        return 'bg-red-500 animate-pulse';
      default:
        return 'bg-dark-border';
    }
  };

  const getIcon = (status: string, phaseName: string) => {
    // Utiliser les icônes React Icons de Font Awesome
    if (status === 'completed') {
      return <FaCheck className="inline" />;
    }
    if (status === 'current') {
      if (phaseName === 'Permis') {
        return <FaFileSignature className="inline" />;
      }
      if (phaseName === 'Structure') {
        return <FaBuilding className="inline" />;
      }
      if (phaseName === 'Finitions') {
        return <FaPaintRoller className="inline" />;
      }
      return <FaBuilding className="inline" />;
    }
    if (status === 'blocked') {
      return <FaExclamation className="inline" />;
    }
    // Pour pending, utiliser les icônes appropriées selon la phase
    if (phaseName === 'Fondations') {
      return <FaLayerGroup className="inline" />;
    }
    if (phaseName === 'Structure') {
      return <FaBuilding className="inline" />;
    }
    if (phaseName === 'Finitions') {
      return <FaPaintRoller className="inline" />;
    }
    if (phaseName === 'Livraison') {
      return <FaKey className="inline" />;
    }
    return <FaQuestionCircle className="inline" />;
  };

  const getPhaseTextColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-400';
      case 'current':
        return 'text-blue-400 font-bold';
      case 'blocked':
        return 'text-red-400 font-bold';
      default:
        return 'text-gray-500';
    }
  };

  const getProgressColor = () => {
    if (statusKey === 'pre_launch') return 'from-cyan-500 to-blue-500';
    if (soldPercentage >= 60) return 'from-blue-500 to-green-500';
    if (soldPercentage >= 40) return 'from-orange-500 to-red-500';
    return 'from-red-500 to-red-600';
  };

  const getProgressIconColor = () => {
    if (statusKey === 'pre_launch') return 'text-cyan-400';
    if (soldPercentage >= 60) return 'text-blue-400';
    if (soldPercentage >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getProgressTextColor = () => {
    if (statusKey === 'pre_launch') return 'text-cyan-400';
    if (soldPercentage >= 60) return 'text-green-400';
    if (soldPercentage >= 40) return 'text-orange-400';
    return 'text-red-400';
  };

  const getTargetZoneColor = () => {
    // Skyline Towers (id: 1) utilise orange
    if (program.id === 1) return 'bg-orange-500/30';
    // Les autres utilisent rouge
    return 'bg-red-500/30';
  };

  const getBorderColor = () => {
    if (healthScore === 'A') return 'hover:border-blue-500/30';
    if (healthScore === 'B') return 'hover:border-emerald-500/30';
    return 'hover:border-red-500/30';
  };

  const getCreatorName = (creator: ProgramCreator) => {
    if (!creator) return 'N/A';
    const first = creator.firstName ?? '';
    const last = creator.lastName ?? '';
    const full = `${first} ${last}`.trim();
    return full || creator.email || 'N/A';
  };

  // Couleur d'alerte selon le programme
  const getAlertColor = () => {
    if (program.id === 2) return 'bg-orange-500/90'; // Garden Residences
    if (program.id === 4) return 'bg-red-500/90'; // Central Plaza
    return 'bg-red-500/90';
  };

  return (
    <div
      className={`bg-dark-card rounded-xl border border-dark-border ${getBorderColor()} transition-all group relative`}
    >
      <div className="p-6">
        <div className="absolute top-4 right-4">
          {isDeleted ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  className="text-green-400 hover:text-white hover:bg-green-600 h-8 w-8 p-0"
                  disabled={isRestoring}
                  onClick={() => restore(program.id)}
                >
                  <FaTrashRestore />
                  <span className="sr-only">Restaurer</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-green-600 text-white **:data-[slot=tooltip-arrow]:fill-green-600">
                {program.deletedAt
                  ? `Restaurer · Supprimé le ${format(parseISO(program.deletedAt), 'd MMM yyyy', { locale: fr })}`
                  : 'Restaurer'}
              </TooltipContent>
            </Tooltip>
          ) : (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="text-dark-text-secondary hover:text-dark-text-primary h-8 w-8 p-0"
                >
                  <FaEllipsisV />
                  <span className="sr-only">Ouvrir le menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[160px]">
                <DropdownMenuItem
                  onClick={() => {
                    setCurrentRow(program);
                    setOpen('edit');
                  }}
                >
                  Modifier
                  <DropdownMenuShortcut>
                    <IconEdit size={16} />
                  </DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    setCurrentRow(program);
                    setOpen('delete');
                  }}
                  className="text-red-500!"
                >
                  Supprimer
                  <DropdownMenuShortcut>
                    <IconTrash size={16} />
                  </DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <div className="flex gap-6">
          {/* Image et badges */}
          <div className="w-80 h-56 rounded-xl overflow-hidden shrink-0 relative">
            <img
              className="w-full h-full object-cover"
              src={
                coverImage ||
                'https://storage.googleapis.com/uxpilot-auth.appspot.com/fee7aa24a2-5788b0556f8fa5c89f98.png'
              }
              alt={program.name}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src =
                  'https://storage.googleapis.com/uxpilot-auth.appspot.com/fee7aa24a2-5788b0556f8fa5c89f98.png';
              }}
            />
            <div className="absolute top-3 left-3">
              <span
                className={`${getStatusColor()} text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg`}
              >
                {STATUS_LABELS[statusKey]}
              </span>
            </div>
            <div className="absolute top-3 right-3">
              <div
                className={`${healthScoreColors[healthScore]} text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg`}
              >
                {healthScore}
              </div>
            </div>
            {alert && (
              <div className={`absolute bottom-3 right-3 ${getAlertColor()} text-white px-2 py-1 rounded-lg text-xs font-medium flex items-center shadow-lg`}>
                {program.id === 4 ? (
                  <FaExclamationCircle className="inline mr-1" />
                ) : (
                  <FaExclamationTriangle className="inline mr-1" />
                )}
                <span>{alert}</span>
              </div>
            )}
          </div>

          {/* Contenu principal */}
          <div className="flex-1">
            {/* En-tête */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-2xl font-bold text-dark-text-primary">
                    {program.name}
                  </h3>
                  <div
                    className={`${healthStatusColors[healthStatus]} px-3 py-1 rounded-full text-xs font-medium flex items-center`}
                  >
                    <FaCircle className="text-xs mr-2 animate-pulse" />
                    {healthStatusLabels[healthStatus]}
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-sm text-dark-text-secondary">
                  <span className="flex items-center">
                    <FaMapMarkerAlt className="mr-2 text-blue-400" />
                    {location}
                  </span>
                  <span className="flex items-center">
                    <FaCalendar className="mr-2 text-purple-400" />
                    Livraison: {deliveryDate}
                  </span>
                  <span className="flex items-center">
                    <FaUser className="mr-2 text-orange-400" />
                    {getCreatorName(program.createdBy)}
                  </span>
                </div>
              </div>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                <div className="text-2xl font-bold mb-1 text-dark-text-primary">
                  {program.totalUnits}
                </div>
                <div className="text-xs text-dark-text-secondary">Total Unités</div>
              </div>
              <div
                className={`bg-dark-bg rounded-lg p-4 border ${statusKey === 'pre_launch'
                    ? 'border-cyan-500/30'
                    : soldPercentage >= 60
                      ? 'border-green-500/30'
                      : soldPercentage >= 40
                        ? 'border-orange-500/30'
                        : 'border-red-500/30'
                  }`}
              >
                <div
                  className={`text-2xl font-bold mb-1 ${statusKey === 'pre_launch'
                      ? 'text-cyan-400'
                      : soldPercentage >= 60
                        ? 'text-green-400'
                        : soldPercentage >= 40
                          ? 'text-orange-400'
                          : 'text-red-400'
                    }`}
                >
                  {soldUnits}
                </div>
                <div className="text-xs text-dark-text-secondary">
                  {statusKey === 'pre_launch' ? 'Réservés' : 'Vendus'} ({soldPercentage}%)
                </div>
              </div>
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                <div className="text-2xl font-bold text-blue-400 mb-1">
                  {revenueDisplay}
                </div>
                <div className="text-xs text-dark-text-secondary">
                  Chiffre d&apos;Affaires Total
                </div>
              </div>
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                <div className="text-2xl font-bold text-emerald-400 mb-1">
                  {marginDisplay}
                </div>
                <div className="text-xs text-dark-text-secondary">Marge Proj.</div>
                {shouldMask ? (
                  <div className="text-xs mt-1 text-dark-text-secondary">--</div>
                ) : (
                  <div
                    className={`flex items-center text-xs mt-1 ${marginTrend >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}
                  >
                    {marginTrend >= 0 ? (
                      <FaArrowUp className="mr-1" />
                    ) : (
                      <FaArrowDown className="mr-1" />
                    )}
                    {marginTrend >= 0 ? '+' : ''}
                    {marginTrend}%
                  </div>
                )}
              </div>
            </div>

            {unitMix.length > 0 && (
              <div className="bg-dark-bg rounded-lg p-4 border border-dark-border mb-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <FaLayerGroup className="text-purple-400" />
                    <span className="text-sm font-medium text-dark-text-primary">
                      Mix Unités - Stock Disponible
                    </span>
                  </div>
                  <span className="text-xs text-dark-text-secondary">
                    {unitMix.reduce(
                      (sum: number, unit: UnitMix) => sum + unit.remaining,
                      0,
                    )}{' '}
                    unités restantes
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {unitMix.map((unit: UnitMix, index: number) => {
                    // Mapping des couleurs pour utiliser des classes Tailwind complètes
                    const colorClasses: Record<
                      string,
                      { bg: string; border: string; text: string }
                    > = {
                      blue: {
                        bg: 'from-blue-500/20 to-blue-600/20',
                        border: 'border-blue-500/40',
                        text: 'text-blue-400',
                      },
                      purple: {
                        bg: 'from-purple-500/20 to-purple-600/20',
                        border: 'border-purple-500/40',
                        text: 'text-purple-400',
                      },
                      cyan: {
                        bg: 'from-cyan-500/20 to-cyan-600/20',
                        border: 'border-cyan-500/40',
                        text: 'text-cyan-400',
                      },
                      orange: {
                        bg: 'from-orange-500/20 to-orange-600/20',
                        border: 'border-orange-500/40',
                        text: 'text-orange-400',
                      },
                      red: {
                        bg: 'from-red-500/20 to-red-600/20',
                        border: 'border-red-500/40',
                        text: 'text-red-400',
                      },
                    };
                    const colors = colorClasses[unit.color] || colorClasses.blue;
                    return (
                      <div
                        key={index}
                        className={`bg-linear-to-r ${colors.bg} border ${colors.border} rounded-lg px-3 py-2 flex items-center space-x-2`}
                      >
                        <span className={`${colors.text} font-bold text-sm`}>
                          {unit.type}
                        </span>
                        <span className="text-dark-text-primary text-sm">
                          {unit.remaining} restants
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Progrès commercial */}
            <div className="space-y-4 mb-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center space-x-2">
                    <FaChartLine className={getProgressIconColor()} />
                    <span className="text-sm font-medium text-dark-text-primary">
                      Progrès Commercial
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className={`font-bold ${getProgressTextColor()}`}>
                      {soldPercentage}%
                    </span>
                    <span className="text-dark-text-secondary">
                      {' '}
                      / Objectif: {salesTarget}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-dark-border rounded-full h-2 relative">
                  <div
                    className={`bg-linear-to-r ${getProgressColor()} h-2 rounded-full`}
                    style={{ width: `${soldPercentage}%` }}
                  ></div>
                  {salesTarget > soldPercentage && statusKey !== 'pre_launch' && (
                    <div
                      className={`absolute top-0 h-2 ${getTargetZoneColor()} rounded-full`}
                      style={{
                        left: `${salesTarget}%`,
                        width: `${100 - salesTarget}%`,
                      }}
                    ></div>
                  )}
                </div>
              </div>

              {/* Calendrier construction */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center space-x-2">
                    <FaHardHat className="text-purple-400" />
                    <span className="text-sm font-medium text-dark-text-primary">
                      Calendrier Construction
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  {constructionPhases.map(
                    (phase: ConstructionPhase, index: number) => {
                      const nextPhase = constructionPhases[index + 1];
                      const isLastPhase = index === constructionPhases.length - 1;
                      const shouldShowLine = !isLastPhase;

                      // Déterminer la couleur de la ligne selon le HTML
                      const getLineColor = () => {
                        if (!nextPhase) return 'bg-dark-border';
                        // Si la phase actuelle est completed, la ligne est verte ou bleue
                        if (phase.status === 'completed') {
                          return nextPhase.status === 'current' ? 'bg-blue-500' : 'bg-green-500';
                        }
                        // Sinon, la ligne est toujours affichée en dark-border
                        return 'bg-dark-border';
                      };

                      return (
                        <React.Fragment key={index}>
                          <div className={`flex-1 flex items-center ${isLastPhase ? 'justify-end' : ''}`}>
                            <div className="flex flex-col items-center">
                              <div
                                className={`${getPhaseColor(phase.status)} text-white w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-lg`}
                              >
                                {getIcon(phase.status, phase.name)}
                              </div>
                              <span
                                className={`text-xs mt-2 ${getPhaseTextColor(phase.status)}`}
                              >
                                {phase.name}
                              </span>
                            </div>
                            {shouldShowLine && (
                              <div
                                className={`flex-1 h-0.5 mx-2 ${getLineColor()}`}
                              ></div>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <div className="flex space-x-2">
                {!isDeleted && (
                  <>
                    <button
                      className={`flex items-center ${healthScore === 'C' ? 'bg-red-600 hover:bg-red-700' : healthScore === 'B' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'} text-white px-4 py-2 rounded-lg text-sm font-medium transition-all`}
                      onClick={() => {
                        if (!program.id) return;
                        navigate({
                          to: healthScore === 'C' ? '/programs/$id/problems' : '/programs/$id',
                          params: { id: program.id },
                        });
                      }}
                    >
                      {healthScore === 'C' ? (
                        <FaExclamationTriangle className="inline mr-2" />
                      ) : (
                        <FaEye className="inline mr-2" />
                      )}
                      {healthScore === 'C' ? 'Voir Problèmes' : 'Voir Détails'}
                    </button>
                    {program.totalUnits > 0 && program.slug ? (
                      <a
                        href={`${PROGRAM_WEB_URL}/${program.slug}`}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FaGlobe className="inline mr-2" />
                        Modèle 360°
                      </a>
                    ) : (
                      <button
                        className="bg-purple-600/40 text-white/60 opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                        disabled
                      >
                        <FaGlobe className="inline mr-2" />
                        Modèle 360°
                      </button>
                    )}
                    <button
                      className="bg-dark-border hover:bg-gray-700 text-dark-text-primary px-4 py-2 rounded-lg text-sm transition-all"
                      onClick={() => {
                        if (!program.id) return;
                        navigate({ to: '/units', search: { program: program.id } });
                      }}
                    >
                      <FaHouse className="inline mr-2" />
                      Gérer Unités
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

type Props = {
  programs: Program[];
  isDeleted?: boolean;
};
const ProgramsGrid: React.FC<Props> = ({ programs, isDeleted }) => {
  return (
    <section className="space-y-6">
      {programs.map((program) => (
        <ProgramCard key={program.id} program={program} isDeleted={isDeleted} />
      ))}
    </section>
  );
};

export default ProgramsGrid;
