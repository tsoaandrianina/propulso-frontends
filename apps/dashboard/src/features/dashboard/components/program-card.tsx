import { format, parse } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FaHome } from 'react-icons/fa';
import { useProgramImage } from '@/features/programs/services/media';
import { formatCurrency } from '@/features/programs/utils/format';
import type { Program } from '@/features/programs/schemas';
import { FaCalendar, FaGlobe } from 'react-icons/fa6';
import { PROGRAM_WEB_URL } from '@/constants';

interface ProgramCardProps {
  program: Program;
  onManage?: (programId: string) => void;
}

const THEME_COLORS = {
  blue: {
    border: 'border-blue-500',
    hover: 'hover:border-blue-500/30',
    text: 'text-blue-400',
    button: 'bg-blue-600 hover:bg-blue-700',
  },
  emerald: {
    border: 'border-emerald-500',
    hover: 'hover:border-emerald-500/30',
    text: 'text-emerald-400',
    button: 'bg-emerald-600 hover:bg-emerald-700',
  },
  purple: {
    border: 'border-purple-500',
    hover: 'hover:border-purple-500/30',
    text: 'text-purple-400',
    button: 'bg-purple-600 hover:bg-purple-700',
  },
  orange: {
    border: 'border-orange-500',
    hover: 'hover:border-orange-500/30',
    text: 'text-orange-400',
    button: 'bg-orange-600 hover:bg-orange-700',
  },
};

const THEME_KEYS = ['blue', 'emerald', 'purple', 'orange'] as const;

const getThemeKeyFromStatus = (status: string | null | undefined) => {
  if (status) {
    const normalized = status.toLowerCase();
    if (
      normalized.includes('pre_launch') ||
      normalized.includes('pré') ||
      normalized.includes('pre') ||
      normalized.includes('lancement')
    ) {
      return 'purple';
    }
    if (
      normalized.includes('on_sale') ||
      normalized.includes('vente') ||
      normalized.includes('commercialisation')
    ) {
      return 'emerald';
    }
    if (normalized.includes('under_construction') || normalized.includes('construction')) {
      return 'blue';
    }
  }
  return THEME_KEYS[0];
};

const resolveHealthLabel = (status?: 'healthy' | 'warning' | 'critical') => {
  if (!status) return undefined;
  if (status === 'healthy') return 'Sain (A)';
  if (status === 'warning') return 'Risque (B)';
  return 'Critique (C)';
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

export const ProgramCard: React.FC<ProgramCardProps> = ({
  program,
  onManage,
}) => {
  const theme = THEME_COLORS[getThemeKeyFromStatus(program.status)];
  const totalUnits = program.totalUnits ?? 0;
  const soldUnits = program.soldUnits ?? 0;
  const soldPercentage =
    totalUnits > 0 ? Math.round((soldUnits / totalUnits) * 100) : 0;
  const soldColor = soldPercentage >= 60 ? 'text-green-400' : 'text-orange-400';
  const revenueText = formatCurrency(program.revenue);
  const deliveryText = formatDelivery(program.delivery);
  const coverImage = useProgramImage(program.coverImage);
  const agentName = program.contact?.company?.name ?? '—';
  const agentAvatar =
    program.contact?.company?.name
      ? 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg'
      : 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg';
  const healthStatus = program.healthStatus ?? 'healthy';
  const healthScore =
    healthStatus === 'critical' ? 'C' : healthStatus === 'warning' ? 'B' : 'A';
  const healthLabel = resolveHealthLabel(healthStatus);
  const healthStyles = {
    A: 'bg-green-500/20 text-green-400 border-green-500/30',
    B: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    C: 'bg-red-500/20 text-red-400 border-red-500/30',
  } as const;

  return (
    <div
      className={`bg-linear-to-r from-dark-bg to-dark-bg/50 rounded-lg p-4 border border-dark-border ${theme.hover} transition-all cursor-pointer`}
    >
      <div className="flex items-center space-x-4">
        <img
          className="w-20 h-20 rounded-xl object-cover shadow-lg"
          src={coverImage || 'https://placehold.co/80x80/png'}
          alt={program.name}
        />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-lg">{program.name}</h4>
              {healthScore && healthLabel && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full border ${healthStyles[healthScore]}`}
                >
                  {healthLabel}
                </span>
              )}
            </div>
            <img
              src={agentAvatar}
              className={`w-8 h-8 rounded-full border-2 ${theme.border}`}
              title={`Sales Agent: ${agentName}`}
              alt={agentName}
            />
          </div>

          <div className="grid grid-cols-3 gap-4 mb-3">
            <div>
              <div className="text-sm font-medium">
                {totalUnits} unités
              </div>
              <div className="text-xs text-dark-text-secondary">
                Inventaire Total
              </div>
            </div>
            <div>
              <div className={`text-sm font-medium ${soldColor}`}>
                {soldPercentage}% vendues
              </div>
              <div className="text-xs text-dark-text-secondary">
                Progression Ventes
              </div>
            </div>
            <div>
              <div className={`text-sm font-medium ${theme.text}`}>
                {revenueText}
              </div>
              <div className="text-xs text-dark-text-secondary">Revenu</div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-dark-text-secondary flex items-center">
              <FaCalendar className="mr-1" />
              Livraison: {deliveryText}
            </span>
            <div className="flex space-x-2">
              {totalUnits > 0 && program.slug ? (
                <a
                  href={`${PROGRAM_WEB_URL}/${program.slug}`}
                  className="flex items-center bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-lg text-xs font-medium transition-all"
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaGlobe className="mr-1" /> Modèle 360°
                </a>
              ) : (
                <button
                  className="flex items-center bg-purple-600/40 text-white/60 opacity-50 px-3 py-1 rounded-lg text-xs font-medium transition-all"
                  disabled
                >
                  <FaGlobe className="mr-1" /> Modèle 360°
                </button>
              )}
              <button
                onClick={() => onManage?.(String(program.id))}
                className={`flex items-center ${theme.button} text-white px-3 py-1 rounded-lg text-xs font-medium transition-all`}
              >
                <FaHome className="mr-1" />
                Gérer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
