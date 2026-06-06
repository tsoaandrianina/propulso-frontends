import {
  conversionFunnelData,
  typologyPerformanceData,
  marketComparisonData,
  marketComparisonStatus,
} from '../data/constants';

export function DetailedMetricsSection() {
  return (
    <section className="mt-8">
      <div className="grid grid-cols-3 gap-6">
        {/* Conversion Funnel */}
        <div className="bg-dark-card rounded-xl border border-dark-border p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <i className="fa-solid fa-filter text-blue-400 mr-2"></i>
            Entonnoir de Conversion
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-dark-text-secondary">
                  {conversionFunnelData.leads.label}
                </span>
                <span className="text-sm font-semibold">
                  {conversionFunnelData.leads.value.toLocaleString('fr-FR')}
                </span>
              </div>
              <div className="w-full bg-dark-bg rounded-full h-3">
                <div
                  className="bg-linear-to-r from-blue-500 to-blue-600 h-3 rounded-full"
                  style={{ width: `${conversionFunnelData.leads.percentage}%` }}
                ></div>
              </div>
            </div>
            <div className="text-center text-xs text-dark-text-secondary">
              ↓ {conversionFunnelData.visits.conversionRate}% conversion
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-dark-text-secondary">
                  {conversionFunnelData.visits.label}
                </span>
                <span className="text-sm font-semibold">
                  {conversionFunnelData.visits.value.toLocaleString('fr-FR')}
                </span>
              </div>
              <div className="w-full bg-dark-bg rounded-full h-3">
                <div
                  className="bg-linear-to-r from-cyan-500 to-cyan-600 h-3 rounded-full"
                  style={{ width: `${conversionFunnelData.visits.percentage}%` }}
                ></div>
              </div>
            </div>
            <div className="text-center text-xs text-dark-text-secondary">
              ↓ {conversionFunnelData.contracts.conversionRate}% conversion
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-dark-text-secondary">
                  {conversionFunnelData.contracts.label}
                </span>
                <span className="text-sm font-semibold">
                  {conversionFunnelData.contracts.value.toLocaleString('fr-FR')}
                </span>
              </div>
              <div className="w-full bg-dark-bg rounded-full h-3">
                <div
                  className="bg-linear-to-r from-green-500 to-green-600 h-3 rounded-full"
                  style={{ width: `${conversionFunnelData.contracts.percentage}%` }}
                ></div>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-dark-border">
            <div className="flex items-center justify-between">
              <span className="text-sm text-dark-text-secondary">Conversion Globale</span>
              <span className="text-2xl font-bold text-green-400">
                {conversionFunnelData.globalConversion}
              </span>
            </div>
          </div>
        </div>

        {/* Typology Performance */}
        <div className="bg-dark-card rounded-xl border border-dark-border p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <i className="fa-solid fa-layer-group text-purple-400 mr-2"></i>
            Performance par Typologie
          </h3>
          <div className="space-y-4">
            {typologyPerformanceData.map((typology) => (
              <div key={typology.name} className="bg-dark-bg rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{typology.name}</span>
                  <span className={`text-sm ${typology.soldColor} font-semibold`}>
                    {typology.sold}
                  </span>
                </div>
                <div className="text-xs text-dark-text-secondary mb-2">{typology.average}</div>
                <div className="w-full bg-dark-card rounded-full h-2">
                  <div
                    className={`bg-linear-to-r ${typology.gradient} h-2 rounded-full`}
                    style={{ width: `${typology.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Market Comparison */}
        <div className="bg-dark-card rounded-xl border border-dark-border p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <i className="fa-solid fa-chart-line text-teal-400 mr-2"></i>
            Benchmark Marché
          </h3>
          <div className="space-y-6">
            {marketComparisonData.map((metric) => (
              <div key={metric.label}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-dark-text-secondary">{metric.label}</span>
                  <div className="text-right">
                    <div className="text-lg font-bold">{metric.value}</div>
                    <div className={`text-xs ${metric.changeColor}`}>{metric.change}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-dark-bg rounded-full h-2">
                    <div
                      className={`bg-linear-to-r ${metric.gradient} h-2 rounded-full`}
                      style={{ width: `${metric.width}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-dark-text-secondary">{metric.market}</span>
                </div>
              </div>
            ))}
            <div className="bg-linear-to-br from-teal-900/30 to-cyan-900/30 rounded-lg p-4 border border-teal-500/20">
              <div className="flex items-start space-x-3">
                <i className="fa-solid fa-trophy text-teal-400 text-xl mt-1"></i>
                <div>
                  <div className="font-semibold text-sm mb-1">{marketComparisonStatus.title}</div>
                  <div className="text-xs text-dark-text-secondary">
                    {marketComparisonStatus.description}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
