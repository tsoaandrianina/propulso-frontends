import { FaEuroSign, FaGaugeHigh, FaPercent, FaMoneyBillTransfer } from 'react-icons/fa6';
import { MetricCard } from './metric-card';
import { financialPulseMetrics } from '../data/constants';

export function FinancialPulseSection() {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold mb-4 flex items-center">
        <i className="fa-solid fa-heart-pulse text-teal-400 mr-2"></i>
        Pouls Financier
      </h2>
      <div className="grid grid-cols-4 gap-6">
        <MetricCard
          title={financialPulseMetrics.securedRevenue.title}
          icon={FaEuroSign}
          iconColor="text-green-400"
          value={financialPulseMetrics.securedRevenue.value}
          trend={financialPulseMetrics.securedRevenue.trend}
          sparklineData={financialPulseMetrics.securedRevenue.sparkline}
        />
        <MetricCard
          title={financialPulseMetrics.salesVelocity.title}
          icon={FaGaugeHigh}
          iconColor="text-blue-400"
          value={financialPulseMetrics.salesVelocity.value}
          subtitle={financialPulseMetrics.salesVelocity.subtitle}
          trend={financialPulseMetrics.salesVelocity.trend}
          sparklineData={financialPulseMetrics.salesVelocity.sparkline}
        />
        <MetricCard
          title={financialPulseMetrics.discountRate.title}
          icon={FaPercent}
          iconColor="text-orange-400"
          value={financialPulseMetrics.discountRate.value}
          subtitle={financialPulseMetrics.discountRate.subtitle}
          trend={financialPulseMetrics.discountRate.trend}
          sparklineData={financialPulseMetrics.discountRate.sparkline}
        />
        <MetricCard
          title={financialPulseMetrics.cashflow.title}
          icon={FaMoneyBillTransfer}
          iconColor="text-red-400"
          value={financialPulseMetrics.cashflow.value}
          subtitle={financialPulseMetrics.cashflow.subtitle}
          trend={financialPulseMetrics.cashflow.trend}
          sparklineData={financialPulseMetrics.cashflow.sparkline}
        />
      </div>
    </section>
  );
}

