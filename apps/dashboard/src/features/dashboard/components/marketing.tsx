import Plot from 'react-plotly.js';
import { useState } from 'react';
import {
  FaWallet,
  FaEuroSign,
  FaUserCheck,
  FaChartLine,
  FaArrowDown,
  FaArrowUp,
  FaBullseye,
  FaStar,
  FaFire,
  FaTrophy,
  FaLightbulb,
  FaShuffle,
  FaChartArea,
  FaDownload,
  FaBullhorn,
  FaPlus,
  FaFilter,
  FaArrowTrendUp,
  FaWrench,
  FaRocket,
  FaUsers,
} from 'react-icons/fa6';
import { FaGoogle, FaInstagram } from 'react-icons/fa';
import {
  aiInsight,
  attributionData,
  attributionLayout,
  attributionFilterOptions,
  campaigns,
  channelStats,
  funnelData,
  funnelLayout,
  funnelSummary,
  northStarMetrics,
  optimizationInsights,
} from '../data/marketing';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  wallet: FaWallet,
  'euro-sign': FaEuroSign,
  'user-check': FaUserCheck,
  'chart-line': FaChartLine,
  'arrow-down': FaArrowDown,
  'arrow-up': FaArrowUp,
  bullseye: FaBullseye,
  star: FaStar,
  fire: FaFire,
  trophy: FaTrophy,
  lightbulb: FaLightbulb,
  shuffle: FaShuffle,
  'chart-area': FaChartArea,
  download: FaDownload,
  bullhorn: FaBullhorn,
  plus: FaPlus,
  filter: FaFilter,
  'arrow-trend-up': FaArrowTrendUp,
  wrench: FaWrench,
  rocket: FaRocket,
  users: FaUsers,
};

const colorConfig = {
  blue: {
    text: 'text-blue-400',
    bg: 'bg-blue-600',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-blue-700',
    border: 'border-blue-500',
    button: 'bg-blue-600 hover:bg-blue-700',
    stroke: '#3b82f6',
  },
  green: {
    text: 'text-green-400',
    bg: 'bg-green-600',
    gradientFrom: 'from-green-500',
    gradientTo: 'to-green-700',
    border: 'border-green-500',
    button: 'bg-green-600 hover:bg-green-700',
    stroke: '#10b981',
  },
  purple: {
    text: 'text-purple-400',
    bg: 'bg-purple-600',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-purple-700',
    border: 'border-purple-500',
    button: 'bg-purple-600 hover:bg-purple-700',
    stroke: '#8b5cf6',
  },
  orange: {
    text: 'text-orange-400',
    bg: 'bg-orange-600',
    gradientFrom: 'from-orange-500',
    gradientTo: 'to-orange-700',
    border: 'border-orange-500',
    button: 'bg-orange-600 hover:bg-orange-700',
    stroke: '#f97316',
  },
};

export function MarketingView() {
  const [campaignStates, setCampaignStates] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: true,
    3: false,
  });

  const toggleCampaign = (index: number) => {
    setCampaignStates((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="space-y-8 w-full">
      {/* AI Insight Banner */}
      <section id="ai-insight-banner">
        <div className="bg-linear-to-r from-purple-600/20 to-pink-600/20 border-2 border-purple-500/50 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-linear-to-br from-purple-500 to-pink-600 p-3 rounded-xl">
              <FaLightbulb className="text-white text-lg" />
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="bg-purple-500 text-white px-2 py-0.5 rounded text-xs font-bold">{aiInsight.badge}</span>
                <span className="text-sm font-semibold text-purple-300">{aiInsight.title}</span>
              </div>
              <p className="text-xs text-dark-text-secondary">{aiInsight.description}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center">
              <FaShuffle className="mr-1" />
              {aiInsight.applyButtonText}
            </button>
            <button className="bg-dark-border hover:bg-gray-700 text-dark-text-primary px-4 py-2 rounded-lg text-xs transition-all">
              {aiInsight.ignoreButtonText}
            </button>
          </div>
        </div>
      </section>

      {/* North Star Metrics */}
      <section id="north-star-metrics" className="grid grid-cols-4 gap-6">
        {northStarMetrics.map((metric, index) => {
          const IconComponent = iconMap[metric.icon] || FaChartLine;
          const StatusIcon = metric.status?.icon ? iconMap[metric.status.icon] : null;
          const FooterIcon = metric.footer?.icon ? iconMap[metric.footer.icon] : null;
          const colors = colorConfig[metric.color as keyof typeof colorConfig] || colorConfig.blue;

          return (
            <div
              key={index}
              className={`bg-linear-to-br ${metric.gradientFrom} ${metric.gradientTo} border-2 ${metric.borderColor} rounded-xl p-6 ${metric.hoverBorderColor} transition-all group cursor-pointer`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`bg-linear-to-br ${colors.gradientFrom} ${colors.gradientTo} p-3 rounded-xl shadow-lg group-hover:scale-110 transition-transform`}>
                  <IconComponent className="text-white text-xl" />
                </div>
                {metric.progress ? (
                  <div className="relative w-20 h-20">
                    <svg className="transform -rotate-90 w-20 h-20">
                      <circle cx="40" cy="40" r="34" stroke="#1e2139" strokeWidth="5" fill="none" />
                      <circle
                        cx="40"
                        cy="40"
                        r="34"
                        stroke={colors.stroke}
                        strokeWidth="5"
                        fill="none"
                        strokeDasharray={metric.progress.strokeDasharray}
                        strokeDashoffset={metric.progress.strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={`text-xs font-bold ${colors.text}`}>{metric.progress.percentage}%</span>
                    </div>
                  </div>
                ) : metric.status ? (
                  <div className="text-right">
                    <span className={`${colors.text} text-sm font-medium flex items-center justify-end`}>
                      {StatusIcon && <StatusIcon className="text-xs mr-1" />}
                      {metric.status.label}
                    </span>
                    {metric.status.subtitle && <span className="text-xs text-dark-text-secondary">{metric.status.subtitle}</span>}
                  </div>
                ) : null}
              </div>
              <div className={`text-sm text-dark-text-secondary mb-1`}>{metric.title}</div>
              <div className={`text-3xl font-bold mb-1 ${colors.text}`}>{metric.value}</div>
              {metric.subtitle && <div className={`text-xs ${colors.text} flex items-center`}>{metric.subtitle}</div>}
              {metric.footer && (
                <div className={`text-xs ${colors.text} flex items-center mt-1`}>
                  {FooterIcon && <FooterIcon className="text-xs mr-1" />}
                  <span>{metric.footer.text}</span>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Attribution Chart Section */}
      <section id="attribution-chart-section">
        <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-blue-500 to-purple-600 p-3 rounded-xl mr-3 shadow-lg">
                <FaChartArea className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Tendance Acquisition Multi-Canal</h3>
                <p className="text-xs text-dark-text-secondary">Volume de leads par source sur les 30 derniers jours • Total: 156 leads qualifiés</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <select 
                aria-label="Filter attribution data"
                className="bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none text-dark-text-primary"
              >
                {attributionFilterOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <button className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center">
                <FaDownload className="mr-1" />
                Exporter
              </button>
            </div>
          </div>
          <div id="attribution-chart-container" style={{ height: '400px' }}>
            <Plot
              data={attributionData}
              layout={attributionLayout}
              config={{ responsive: true, displayModeBar: false, displaylogo: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
          <div className="grid grid-cols-5 gap-4 mt-6">
            {channelStats.map((channel, index) => {
              const trendColorMap = {
                green: 'text-green-400',
                orange: 'text-orange-400',
                red: 'text-red-400',
                gray: 'text-dark-text-secondary',
              };

              const channelColorMap: Record<string, string> = {
                'channel-google': 'bg-linear-to-br from-[#4285f4] to-[#34a853]',
                'channel-facebook': 'bg-linear-to-br from-[#1877f2] to-[#0d5bb8]',
                'channel-instagram': 'bg-linear-to-br from-[#e1306c] via-[#fd1d1d] to-[#f77737]',
                'channel-portals': 'bg-linear-to-br from-[#ff6b35] to-[#f7931e]',
                'channel-walkin': 'bg-linear-to-br from-[#667eea] to-[#764ba2]',
              };

              return (
                <div key={index} className="bg-dark-bg rounded-lg p-4 border border-dark-border">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className={`w-3 h-3 rounded-full ${channelColorMap[channel.channelClass] || channel.channelClass}`}></div>
                    <span className="text-xs font-medium text-dark-text-secondary">{channel.name}</span>
                  </div>
                  <div className="text-2xl font-bold text-white">{channel.leads}</div>
                  <div className={`text-xs ${trendColorMap[channel.trend.color]} mt-1`}>{channel.trend.value}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Campaigns & Funnel Section */}
      <section id="campaigns-funnel-section" className="grid grid-cols-2 gap-6">
        {/* Campaigns Table Widget */}
        <div id="campaigns-table-widget" className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-cyan-500 to-blue-600 p-3 rounded-xl mr-3 shadow-lg">
                <FaBullhorn className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Performance Campagnes Actives</h3>
                <p className="text-xs text-dark-text-secondary">Analyse en temps réel • 8 campagnes en cours</p>
              </div>
            </div>
            <button className="text-cyan-500 hover:text-cyan-400 text-sm transition-colors flex items-center">
              <FaPlus className="mr-1" />
              Nouvelle
            </button>
          </div>
          <div className="space-y-3">
            {campaigns.map((campaign, index) => {
              const cplColorMap = {
                green: 'text-green-400',
                yellow: 'text-yellow-400',
                red: 'text-red-400',
              };
              const borderHoverMap = {
                green: 'hover:border-green-500/30',
                blue: 'hover:border-blue-500/30',
                orange: 'hover:border-orange-500/30',
                red: 'hover:border-red-500/30',
              };

              return (
                <div
                  key={index}
                  className={`bg-dark-bg rounded-lg p-4 border border-dark-border ${borderHoverMap[campaign.statusColor.replace('bg-', '').replace('-500', '') as keyof typeof borderHoverMap]} transition-all`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${campaign.statusColor}`}></div>
                      <div>
                        <div className="font-semibold text-sm">{campaign.name}</div>
                        <div className="text-xs text-dark-text-secondary">
                          {campaign.platform} • {campaign.duration}
                        </div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={campaignStates[index]}
                        onChange={() => toggleCampaign(index)}
                        className="sr-only peer"
                        aria-label={`Toggle campaign ${campaign.name}`}
                      />
                      <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500"></div>
                    </label>
                  </div>
                  <div className="grid grid-cols-4 gap-3 text-center">
                    <div>
                      <div className="text-xs text-dark-text-secondary mb-1">Dépenses</div>
                      <div className="text-sm font-bold text-white">{campaign.metrics.expenses}</div>
                    </div>
                    <div>
                      <div className="text-xs text-dark-text-secondary mb-1">Leads</div>
                      <div className="text-sm font-bold text-white">{campaign.metrics.leads}</div>
                    </div>
                    <div>
                      <div className="text-xs text-dark-text-secondary mb-1">CPL</div>
                      <div className={`text-sm font-bold ${cplColorMap[campaign.metrics.cplColor]}`}>{campaign.metrics.cpl}</div>
                    </div>
                    <div>
                      <div className="text-xs text-dark-text-secondary mb-1">Conv.</div>
                      <div className="text-sm font-bold text-white">{campaign.metrics.conversion}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Funnel Widget */}
        <div id="funnel-widget" className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-purple-500 to-pink-600 p-3 rounded-xl mr-3 shadow-lg">
                <FaFilter className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Tunnel Marketing → Ventes</h3>
                <p className="text-xs text-dark-text-secondary">Analyse de la conversion sur 30 jours</p>
              </div>
            </div>
            <button className="text-purple-500 hover:text-purple-400 text-sm transition-colors">Optimiser</button>
          </div>
          <div id="funnel-chart-container" style={{ height: '420px' }}>
            <Plot
              data={funnelData}
              layout={funnelLayout}
              config={{ responsive: true, displayModeBar: false, displaylogo: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
          <div className="mt-6 bg-linear-to-r from-green-600/20 to-emerald-600/20 border border-green-500/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-dark-text-secondary mb-1">Taux de Conversion Final</div>
                <div className="text-2xl font-bold text-green-400">{funnelSummary.finalConversionRate}</div>
                <div className="text-xs text-green-400 mt-1">{funnelSummary.finalConversionLabel}</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-dark-text-secondary mb-1">Score Qualité Marketing</div>
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={i < Math.floor(funnelSummary.qualityScore) ? 'text-yellow-400 fill-current' : 'text-yellow-400'}
                    />
                  ))}
                </div>
                <div className="text-xs text-yellow-400 mt-1">{funnelSummary.qualityScoreLabel}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Optimization Insights Section */}
      <section id="optimization-insights" className="bg-linear-to-br from-indigo-600/10 to-purple-600/10 border border-indigo-500/30 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="bg-linear-to-r from-indigo-500 to-purple-600 p-3 rounded-xl mr-3 shadow-lg">
              <FaUsers className="text-white text-lg" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Recommandations d&apos;Optimisation IA</h3>
              <p className="text-xs text-dark-text-secondary">Actions suggérées pour améliorer le ROI marketing</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {optimizationInsights.map((insight, index) => {
            const IconComponent =
              insight.iconType === 'brand' ? (insight.icon === 'google' ? FaGoogle : FaInstagram) : iconMap[insight.icon] || FaUsers;
            const ButtonIcon = iconMap[insight.buttonIcon] || FaArrowTrendUp;

            return (
              <div key={index} className={`bg-dark-card rounded-lg p-5 border border-dark-border ${insight.borderHover} transition-all`}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`bg-linear-to-br ${insight.gradientFrom.replace('from-', 'from-').replace('-600', '-500')} ${insight.gradientTo.replace('to-', 'to-').replace('-600', '-500')} p-3 rounded-xl`}>
                    <IconComponent className="text-white text-xl" />
                  </div>
                  <span className={`${insight.badge.color} text-white px-3 py-1 rounded-full text-xs font-bold`}>{insight.badge.text}</span>
                </div>
                <div className="text-lg font-bold text-white mb-2">{insight.title}</div>
                <div className="text-xs text-dark-text-secondary mb-4">{insight.description}</div>
                <button
                  className={`w-full bg-linear-to-r ${insight.gradientFrom} ${insight.gradientTo} hover:opacity-90 text-white px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center`}
                >
                  <ButtonIcon className="mr-1" />
                  {insight.buttonText}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

