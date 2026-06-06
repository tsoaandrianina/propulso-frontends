import { FaCheckCircle } from 'react-icons/fa';
import {
  FaArrowUp,
  FaArrowDown,
  FaBuilding,
  FaEuroSign,
  FaHouse,
} from 'react-icons/fa6';
import { useProgramStatsQuery } from '@/hooks/api/query/use-programs';
import { formatCurrency } from '../utils/format';
import { useFinancialStatus } from '../hooks/use-financial-status';

const ProgramStats = () => {
  const { showFinancialStatus, canToggleFinancialStatus } = useFinancialStatus();
  const { stats, isLoading } = useProgramStatsQuery();

  const totalPrograms = stats?.totalPrograms ?? 0;
  const activePrograms = stats?.activePrograms ?? 0;
  const availableUnits = stats?.availableUnits ?? 0;
  const totalUnits = stats?.totalUnits ?? 0;
  const totalRevenue = stats?.totalRevenue ?? null;

  const programTrendUp = stats?.totalProgramsChangeDirection !== 'down';
  const revenueTrendUp = stats?.totalRevenueChangeDirection !== 'down';
  const hasRevenueTrend =
    stats?.totalRevenueChangePercentage !== null &&
    stats?.totalRevenueChangePercentage !== undefined &&
    stats?.totalRevenueChangeDirection !== null &&
    stats?.totalRevenueChangeDirection !== undefined;

  const programTrendValue = Math.abs(
    stats?.totalProgramsChangePercentage ?? 0,
  ).toFixed(0);
  const revenueTrendValue = hasRevenueTrend
    ? Math.abs(stats?.totalRevenueChangePercentage ?? 0).toFixed(0)
    : '---';
  const shouldMask = canToggleFinancialStatus && !showFinancialStatus;
  const revenueDisplay = shouldMask ? '—' : formatCurrency(totalRevenue);

  if (isLoading) {
    return <ProgramStatsSkeleton />;
  }

  return (
    <section id="programs-stats" className="grid grid-cols-4 gap-6 mb-8">
      <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-linear-to-br from-blue-500 to-blue-600 p-3 rounded-xl">
            <FaBuilding className="inline text-white text-xl" />
          </div>
          <span
            className={`text-sm font-medium flex items-center ${
              programTrendUp ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {programTrendUp ? (
              <FaArrowUp className="inline text-xs mr-1" />
            ) : (
              <FaArrowDown className="inline text-xs mr-1" />
            )}
            {programTrendUp ? '+' : '-'}
            {programTrendValue}%
          </span>
        </div>
        <div className="text-3xl font-bold mb-1">{totalPrograms}</div>
        <div className="text-dark-text-secondary text-sm">Total Programmes</div>
      </div>

      <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-linear-to-br from-green-500 to-green-600 p-3 rounded-xl">
            <FaCheckCircle className="inline text-white text-xl" />
          </div>
          <span className="text-green-400 text-sm font-medium">Actif</span>
        </div>
        <div className="text-3xl font-bold mb-1">{activePrograms}</div>
        <div className="text-dark-text-secondary text-sm">En Cours</div>
      </div>

      <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-linear-to-br from-purple-500 to-purple-600 p-3 rounded-xl">
            <FaHouse className="inline text-white text-xl" />
          </div>
          <span className="text-blue-400 text-sm font-medium">{totalUnits}</span>
        </div>
        <div className="text-3xl font-bold mb-1">{availableUnits}</div>
        <div className="text-dark-text-secondary text-sm">
          Unités Disponibles
        </div>
      </div>

      <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
        <div className="flex items-center justify-between mb-4">
          <div className="bg-linear-to-br from-emerald-500 to-emerald-600 p-3 rounded-xl">
            <FaEuroSign className="inline text-white text-xl" />
          </div>
          <span
            className={`text-sm font-medium flex items-center ${
              revenueTrendUp ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {shouldMask ? (
              '—'
            ) : hasRevenueTrend ? (
              <>
                {revenueTrendUp ? (
                  <FaArrowUp className="inline text-xs mr-1" />
                ) : (
                  <FaArrowDown className="inline text-xs mr-1" />
                )}
                {revenueTrendUp ? '+' : '-'}
                {revenueTrendValue}%
              </>
            ) : (
              '---'
            )}
          </span>
        </div>
        <div className="text-3xl font-bold mb-1">
          {revenueDisplay}
        </div>
        <div className="text-dark-text-secondary text-sm">
          Chiffre d&apos;Affaires Total
        </div>
      </div>
    </section>
  );
};

const ProgramStatsSkeleton = () => {
  return (
    <section id="programs-stats" className="grid grid-cols-4 gap-6 mb-8">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={`programs-stats-skeleton-${index}`}
          className="bg-dark-card rounded-xl p-6 border border-dark-border animate-pulse"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-gray-700 rounded-xl" />
            <div className="h-4 bg-gray-700 rounded w-12" />
          </div>
          <div className="h-8 bg-gray-700 rounded w-20 mb-2" />
          <div className="h-4 bg-gray-700 rounded w-32" />
        </div>
      ))}
    </section>
  );
};

export default ProgramStats;
