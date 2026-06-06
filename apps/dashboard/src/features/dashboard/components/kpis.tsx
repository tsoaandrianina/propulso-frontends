import { useEffect, useState } from 'react';
import type { IconType } from 'react-icons';
import { FaArrowDown, FaArrowUp } from 'react-icons/fa6';
import { EMPTY_KPIS, buildKpis } from '../data/kpi-cards';
import { fetchDashboardKpis } from '../services';

export type TrendDirection = 'up' | 'down' | 'neutral';

export interface TrendData {
  direction: TrendDirection;
  value: string;
  label: string;
}

export interface KPIData {
  id: string;
  icon: IconType;
  iconGradient: {
    from: string;
    to: string;
  };
  mainValue: string;
  label: string;
  trend?: TrendData;
  metadata: string;
  buttonText: string;
  hoverBorderColor: string;
  buttonColor: string;
  buttonHoverColor: string;
  metadataColor: string;
  tooltip?: string;
  onAction?: () => void;
}

interface KPICardProps {
  kpi: KPIData;
}

interface KPISectionProps {
  onKPIAction?: (kpiId: string) => void;
}

const getTrendIcon = (direction: TrendDirection) => {
  switch (direction) {
    case 'up':
      return FaArrowUp;
    case 'down':
      return FaArrowDown;
    default:
      return null;
  }
};

const getTrendColor = (direction: TrendDirection): string => {
  switch (direction) {
    case 'up':
      return 'text-green-400';
    case 'down':
      return 'text-red-400';
    default:
      return 'text-green-400';
  }
};

export const KPICard: React.FC<KPICardProps> = ({ kpi }) => {
  const TrendIcon = kpi.trend ? getTrendIcon(kpi.trend.direction) : null;
  const trendColor = kpi.trend ? getTrendColor(kpi.trend.direction) : '';

  return (
    <div
      className={`bg-dark-card rounded-xl p-6 border border-dark-border hover:${kpi.hoverBorderColor} transition-all group cursor-pointer`}
      data-tooltip={kpi.tooltip}
      onClick={kpi.onAction}
    >
      {/* Header avec icône et trend */}
      <div className="flex items-center justify-between mb-4">
        <div
          className={`bg-linear-to-br ${kpi.iconGradient.from} ${kpi.iconGradient.to} p-3 rounded-xl shadow-lg group-hover:scale-105 transition-transform`}
        >
          <kpi.icon className="text-white text-xl" />
        </div>

        {kpi.trend && (
          <div className="text-right">
            <span
              className={`${trendColor} text-sm font-medium flex items-center`}
            >
              {TrendIcon && <TrendIcon className="text-xs mr-1" />}
              {kpi.trend.value}
            </span>
            <span className="text-xs text-dark-text-secondary">
              {kpi.trend.label}
            </span>
          </div>
        )}
      </div>

      {/* Valeur principale */}
      <div className="text-3xl font-bold mb-1">{kpi.mainValue}</div>

      {/* Label */}
      <div className="text-dark-text-secondary text-sm">{kpi.label}</div>

      {/* Footer avec metadata et bouton */}
      <div className="text-xs mt-2 flex items-center justify-between">
        <span className={kpi.metadataColor}>{kpi.metadata}</span>
        <button
          className={`${kpi.buttonColor} ${kpi.buttonHoverColor} text-white px-2 py-1 rounded text-xs transition-all opacity-0 group-hover:opacity-100`}
          onClick={(e) => {
            e.stopPropagation();
            kpi.onAction?.();
          }}
        >
          {kpi.buttonText}
        </button>
      </div>
    </div>
  );
};

export const KPICardSkeleton: React.FC = () => {
  return (
    <div className="bg-dark-card rounded-xl p-6 border border-dark-border animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-gray-700 rounded-xl" />
        <div className="text-right">
          <div className="h-4 bg-gray-700 rounded w-12 mb-1" />
          <div className="h-3 bg-gray-700 rounded w-16" />
        </div>
      </div>
      <div className="h-8 bg-gray-700 rounded w-20 mb-1" />
      <div className="h-4 bg-gray-700 rounded w-28 mb-2" />
      <div className="h-3 bg-gray-700 rounded w-full" />
    </div>
  );
};


export const KPISection: React.FC<KPISectionProps> = ({ onKPIAction }) => {
  const [kpis, setKpis] = useState<KPIData[]>(buildKpis(EMPTY_KPIS));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardKpis()
      .then((data) => setKpis(buildKpis(data)))
      .finally(() => setLoading(false));
  }, []);

  const handleKPIAction = (kpi: KPIData) => {
    if (kpi.onAction) kpi.onAction();
    if (onKPIAction) onKPIAction(kpi.id);
  };

  return (
    <section
      id="kpi-section"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8"
      role="region"
      aria-label="Key Performance Indicators"
    >
      {loading
        ? EMPTY_KPIS.map((k) => <KPICardSkeleton key={k.id} />)
        : kpis.map((kpi) => (
            <KPICard
              key={kpi.id}
              kpi={{ ...kpi, onAction: () => handleKPIAction(kpi) }}
            />
          ))}
    </section>
  );
};
