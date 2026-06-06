import Plot from 'react-plotly.js';
import {FaHardHat} from "react-icons/fa";
import {
  FaPhone,
  FaFileInvoice,
  FaChartLine,
  FaArrowUp,
  FaCalendarCheck,
  FaLocationDot,
  FaHourglassHalf,
  FaClock,
  FaTrophy,
  FaArrowTrendUp,
  FaFire,
  FaCrown,
  FaChartColumn,
  FaBullseye,
  FaCircleInfo,
  FaMedal,
  FaGraduationCap,
  FaRocket,
} from 'react-icons/fa6';
import { FaComments, FaFileSignature } from 'react-icons/fa';
import {
  activityMixData,
  activityMixLayout,
  liveActivityKPIs,
  leaderboardFilterOptions,
  monthlyGoal,
  teamInsights,
  topPerformers,
  watchlistItems,
} from '../data/sales';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  phone: FaPhone,
  'hard-hat': FaHardHat,
  'file-invoice': FaFileInvoice,
  'chart-line': FaChartLine,
  'arrow-up': FaArrowUp,
  'calendar-check': FaCalendarCheck,
  'location-dot': FaLocationDot,
  'hourglass-half': FaHourglassHalf,
  clock: FaClock,
  trophy: FaTrophy,
  'arrow-trend-up': FaArrowTrendUp,
  fire: FaFire,
  crown: FaCrown,
  'chart-column': FaChartColumn,
  bullseye: FaBullseye,
  medal: FaMedal,
  'graduation-cap': FaGraduationCap,
  rocket: FaRocket,
  comments: FaComments,
  'file-signature': FaFileSignature,
  calendar: FaCalendarCheck,
};

const colorConfig = {
  blue: {
    text: 'text-blue-400',
    bg: 'bg-blue-600',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-blue-700',
    border: 'border-blue-500',
    button: 'bg-blue-600 hover:bg-blue-700',
  },
  purple: {
    text: 'text-purple-400',
    bg: 'bg-purple-600',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-purple-700',
    border: 'border-purple-500',
    button: 'bg-purple-600 hover:bg-purple-700',
  },
  cyan: {
    text: 'text-cyan-400',
    bg: 'bg-cyan-600',
    gradientFrom: 'from-cyan-500',
    gradientTo: 'to-cyan-700',
    border: 'border-cyan-500',
    button: 'bg-cyan-600 hover:bg-cyan-700',
  },
  green: {
    text: 'text-green-400',
    bg: 'bg-green-600',
    gradientFrom: 'from-green-500',
    gradientTo: 'to-green-700',
    border: 'border-green-500',
    button: 'bg-green-600 hover:bg-green-700',
  },
  yellow: {
    text: 'text-yellow-400',
    bg: 'bg-yellow-600',
    gradientFrom: 'from-yellow-500',
    gradientTo: 'to-yellow-700',
    border: 'border-yellow-500',
    button: 'bg-yellow-600 hover:bg-yellow-700',
  },
  orange: {
    text: 'text-orange-400',
    bg: 'bg-orange-600',
    gradientFrom: 'from-orange-500',
    gradientTo: 'to-orange-700',
    border: 'border-orange-500',
    button: 'bg-orange-600 hover:bg-orange-700',
  },
  gray: {
    text: 'text-gray-300',
    bg: 'bg-gray-600',
    gradientFrom: 'from-gray-400',
    gradientTo: 'to-gray-500',
    border: 'border-gray-400',
    button: 'bg-gray-600 hover:bg-gray-700',
  },
};

export function SalesView() {
  return (
    <div className="space-y-8 w-full">
      {/* Live Activity Section */}
      <section id="live-activity-section" className="grid grid-cols-4 gap-6">
        {liveActivityKPIs.map((kpi, index) => {
          const IconComponent = iconMap[kpi.icon] || FaPhone;
          const FooterIcon = kpi.footer.icon ? iconMap[kpi.footer.icon] : null;
          const StatusIcon = kpi.status?.icon ? iconMap[kpi.status.icon] : null;
          const colors = colorConfig[kpi.color as keyof typeof colorConfig] || colorConfig.blue;

          return (
            <div
              key={index}
              className={`bg-linear-to-br ${kpi.gradientFrom} ${kpi.gradientTo} border-2 ${kpi.borderColor} rounded-xl p-6 ${kpi.hoverBorderColor} transition-all group cursor-pointer ${
                index === 0 ? 'animate-pulse' : ''
              }`}
              style={index === 0 ? { boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)' } : undefined}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`bg-linear-to-br ${colors.gradientFrom} ${colors.gradientTo} p-3 rounded-xl shadow-lg group-hover:scale-110 transition-transform`}>
                  <IconComponent className="text-white text-xl" />
                </div>
                {kpi.progress ? (
                  <div className="relative w-16 h-16">
                    <svg className="transform -rotate-90 w-16 h-16">
                      <circle cx="32" cy="32" r="28" stroke="#1e2139" strokeWidth="4" fill="none" />
                      <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke={
                          kpi.color === 'blue'
                            ? '#3b82f6'
                            : kpi.color === 'purple'
                              ? '#8b5cf6'
                              : kpi.color === 'cyan'
                                ? '#06b6d4'
                                : '#10b981'
                        }
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={kpi.progress.strokeDasharray}
                        strokeDashoffset={kpi.progress.strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={`text-xs font-bold ${colors.text}`}>{kpi.progress.percentage}%</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-right">
                    {kpi.status && (
                      <>
                        <span className={`${colors.text} text-sm font-medium flex items-center`}>
                          {StatusIcon && <StatusIcon className="text-xs mr-1" />}
                          {kpi.status.label}
                        </span>
                        <span className="text-xs text-dark-text-secondary">{kpi.status.subtitle}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className={`text-4xl font-bold mb-1 ${colors.text}`}>{kpi.value}</div>
              <div className="text-dark-text-secondary text-sm mb-1">{kpi.title}</div>
              <div className={`text-xs ${colors.text} flex items-center`}>
                {FooterIcon && <FooterIcon className="text-xs mr-1" />}
                <span>{kpi.footer.text}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Leaderboard Section */}
      <section id="leaderboard-section">
        <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-yellow-500 to-orange-600 p-3 rounded-xl mr-3 shadow-lg">
                <FaTrophy className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Top Performers (Ce Mois)</h3>
                <p className="text-xs text-dark-text-secondary">
                  Classement des meilleurs vendeurs • Objectif mensuel: {monthlyGoal}K€ par agent
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <select aria-label="Leaderboard filter options" className="bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none text-dark-text-primary">
                {leaderboardFilterOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <button className="bg-linear-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center">
                <FaMedal className="mr-1" />
                Voir Détails
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {/* Top 3 Performers */}
            {topPerformers.slice(0, 3).map((performer, index) => {
              const colors = colorConfig[performer.color as keyof typeof colorConfig] || colorConfig.yellow;
              const isFirst = performer.rank === 1;

              return (
                <div
                  key={performer.rank}
                  className={`bg-linear-to-r ${performer.gradientFrom} ${performer.gradientTo} border-2 ${performer.borderColor} rounded-xl p-5 animate-in fade-in slide-in-from-bottom-4 duration-500`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <div
                          className={`absolute -top-2 -left-2 bg-linear-to-br ${colors.gradientFrom} ${colors.gradientTo} w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-lg`}
                        >
                          {performer.rank}
                        </div>
                        <img
                          src={performer.avatar}
                          alt={performer.name}
                          className={`w-16 h-16 rounded-full border-4 ${colors.border}`}
                        />
                      </div>
                      <div>
                        <div className={`font-bold text-lg ${colors.text} flex items-center`}>
                          {performer.name}
                          {isFirst && <FaFire className="text-orange-500 ml-2 animate-pulse" />}
                        </div>
                        <div className="text-xs text-dark-text-secondary">
                          {performer.role} {performer.project && `• ${performer.project}`}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-3xl font-bold ${colors.text}`}>{performer.amount}</div>
                      <div className="text-xs text-dark-text-secondary">
                        {performer.percentage}% de l&apos;objectif
                      </div>
                      <div className="flex items-center justify-end mt-2 space-x-2">
                        <span className={`${colors.bg} text-white px-3 py-1 rounded-full text-xs font-bold`}>
                          {performer.units} Unités
                        </span>
                        {performer.badge && (
                          <span className="bg-linear-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-lg">
                            <FaCrown className="mr-1" />
                            {performer.badge}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="w-full bg-dark-border rounded-full h-3 overflow-hidden">
                      <div
                        className={`bg-linear-to-r ${colors.gradientFrom} ${colors.gradientTo} h-3 rounded-full relative ${
                          performer.percentage > 100 ? 'animate-pulse' : ''
                        }`}
                        style={{
                          width: `${Math.min(performer.percentage, 100)}%`,
                          boxShadow:
                            performer.percentage > 100
                              ? performer.color === 'yellow'
                                ? '0 0 20px rgba(234, 179, 8, 0.6)'
                                : performer.color === 'gray'
                                  ? '0 0 20px rgba(156, 163, 175, 0.6)'
                                  : '0 0 20px rgba(249, 115, 22, 0.6)'
                              : undefined,
                        }}
                      >
                        <div className="absolute right-2 top-0 h-full flex items-center">
                          <span className="text-xs font-bold text-white drop-shadow-lg">{performer.percentage}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Rank 4-5 Performers */}
            <div className="grid grid-cols-2 gap-4">
              {topPerformers.slice(3).map((performer) => {
                const colors = colorConfig[performer.color as keyof typeof colorConfig] || colorConfig.blue;

                return (
                  <div
                    key={performer.rank}
                    className="bg-dark-bg border border-dark-border rounded-lg p-4 hover:border-blue-500/30 transition-all"
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <div className={`${colors.bg} text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold`}>
                        {performer.rank}
                      </div>
                      <img src={performer.avatar} alt={performer.name} className="w-10 h-10 rounded-full" />
                      <div className="flex-1">
                        <div className="font-semibold text-sm">{performer.name}</div>
                        <div className="text-xs text-dark-text-secondary">{performer.role}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`text-xl font-bold ${colors.text}`}>{performer.amount}</div>
                        <div className="text-xs text-dark-text-secondary">{performer.percentage}% objectif</div>
                      </div>
                      <div className="text-right">
                        <span className={`${colors.bg} text-white px-2 py-1 rounded text-xs font-bold`}>
                          {performer.units} Unités
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-dark-border rounded-full h-2 mt-3">
                      <div className={`${colors.bg} h-2 rounded-full`} style={{ width: `${performer.percentage}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Activity & Closing Section */}
      <section id="activity-closing-section" className="grid grid-cols-2 gap-6">
        {/* Activity Mix Widget */}
        <div id="activity-mix-widget" className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-indigo-500 to-purple-600 p-3 rounded-xl mr-3 shadow-lg">
                <FaChartColumn className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Mix d&apos;Activité</h3>
                <p className="text-xs text-dark-text-secondary">Répartition des efforts commerciaux sur 7 jours</p>
              </div>
            </div>
            <button className="text-indigo-500 hover:text-indigo-400 text-sm transition-colors">Détails</button>
          </div>
          <div id="activity-chart-container" style={{ height: '340px' }}>
            <Plot
              data={activityMixData}
              layout={activityMixLayout}
              config={{ responsive: true, displayModeBar: false, displaylogo: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>

        {/* Closing Watchlist Widget */}
        <div id="closing-watchlist-widget" className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-green-500 to-emerald-600 p-3 rounded-xl mr-3 shadow-lg">
                <FaBullseye className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Watchlist Signatures (Cette Semaine)</h3>
                <p className="text-xs text-dark-text-secondary">Deals chauds prêts à conclure • 3,8M€ potentiel</p>
              </div>
            </div>
            <button className="text-green-500 hover:text-green-400 text-sm transition-colors">Voir Tout</button>
          </div>
          <div className="space-y-3">
            {watchlistItems.map((item, index) => {
              const ButtonIcon = iconMap[item.buttonIcon] || FaPhone;
              const colorMap = {
                green: {
                  bg: 'from-green-500/10 to-emerald-500/10',
                  hover: 'hover:from-green-500/20 hover:to-emerald-500/20',
                  border: 'border-green-500/30',
                  text: 'text-green-400',
                  badge: 'bg-green-500',
                  button: 'bg-green-500 hover:bg-green-600',
                },
                yellow: {
                  bg: 'from-yellow-500/10 to-orange-500/10',
                  hover: 'hover:from-yellow-500/20 hover:to-orange-500/20',
                  border: 'border-yellow-500/30',
                  text: 'text-yellow-400',
                  badge: 'bg-yellow-500',
                  button: 'bg-yellow-500 hover:bg-yellow-600',
                },
                orange: {
                  bg: 'from-orange-500/10 to-red-500/10',
                  hover: 'hover:from-orange-500/20 hover:to-red-500/20',
                  border: 'border-orange-500/30',
                  text: 'text-orange-400',
                  badge: 'bg-orange-500',
                  button: 'bg-orange-500 hover:bg-orange-600',
                },
              };
              const colors = colorMap[item.color];

              return (
                <div
                  key={index}
                  className={`bg-linear-to-r ${colors.bg} border ${colors.border} rounded-lg p-4 ${colors.hover} transition-all`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <img
                        src={item.avatar}
                        alt={item.name}
                        className={`w-10 h-10 rounded-full border-2 ${
                          item.color === 'green'
                            ? 'border-green-500'
                            : item.color === 'yellow'
                              ? 'border-yellow-500'
                              : 'border-orange-500'
                        }`}
                      />
                      <div>
                        <div className="font-semibold text-sm">{item.name}</div>
                        <div className="text-xs text-dark-text-secondary">
                          {item.typology} • {item.project}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${colors.text}`}>{item.amount}</div>
                      <div className="flex items-center justify-end space-x-1">
                        <div className={`${colors.badge} text-white px-2 py-1 rounded-full text-xs font-bold flex items-center`}>
                          {item.probability >= 90 && <FaFire className="mr-1" />}
                          {item.probability}%
                        </div>
                        <FaCircleInfo
                          className="text-dark-text-secondary hover:text-blue-400 cursor-help text-xs transition-colors"
                          title="Probabilité calculée automatiquement selon l'étape du pipeline et l'historique d'engagement"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-dark-text-secondary">Agent: {item.agent}</span>
                    <button className={`${colors.button} text-white px-3 py-1 rounded transition-all font-medium flex items-center`}>
                      <ButtonIcon className="mr-1" />
                      {item.buttonText}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team Insights Section */}
      <section id="team-insights-section" className="bg-linear-to-br from-indigo-600/10 to-purple-600/10 border border-indigo-500/30 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="bg-linear-to-r from-indigo-500 to-purple-600 p-3 rounded-xl mr-3 shadow-lg">
              <FaMedal className="text-white text-lg" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Insights Équipe Commerciale</h3>
              <p className="text-xs text-dark-text-secondary">Recommandations pour optimiser les performances de l&apos;équipe</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {teamInsights.map((insight, index) => {
            const IconComponent = iconMap[insight.icon] || FaMedal;

            return (
              <div key={index} className="bg-dark-card rounded-lg p-4 border border-dark-border">
                <div className="flex items-center justify-between mb-3">
                  <IconComponent className={`${insight.iconColor} text-2xl`} />
                  <span className={`${insight.badge.color} text-white px-2 py-1 rounded-full text-xs font-bold`}>
                    {insight.badge.text}
                  </span>
                </div>
                <div className="text-2xl font-bold text-white mb-1">{insight.title}</div>
                <div className="text-xs text-dark-text-secondary mb-3">{insight.description}</div>
                <button
                  className={`w-full bg-linear-to-r ${insight.gradientFrom} ${insight.gradientTo} hover:opacity-90 text-white px-3 py-2 rounded text-xs font-medium transition-all`}
                >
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

