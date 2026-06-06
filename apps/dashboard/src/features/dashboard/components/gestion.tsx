import Plot from 'react-plotly.js';
import {
  FaClock,
  FaCoins,
  FaFileCircleExclamation,
  FaWarehouse,
  FaChartGantt,
  FaGaugeHigh,
  FaScaleBalanced,
  FaTriangleExclamation,
  FaUsers,
  FaTruck,
  FaWrench,
  FaLightbulb,
  FaFolderOpen,
  FaCircleXmark,
  FaCircleHalfStroke,
  FaCircle,
  FaDownload,
  FaCircleCheck,
  FaArrowUp,
  FaHourglassHalf,
} from 'react-icons/fa6';
import { FaExclamationTriangle, FaHardHat, FaCheckCircle } from 'react-icons/fa';
import {
  administrativeFiles,
  adminFileFilterOptions,
  constructionResources,
  deliveryRiskProjects,
  ganttData,
  ganttFilterOptions,
  ganttLayout,
  gaugeData,
  gaugeLayout,
  notaryData,
  notaryLayout,
  operationalKPIs,
  operationalRecommendations,
  resourceAlert,
} from '../data/gestion';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  clock: FaClock,
  coins: FaCoins,
  'file-circle-exclamation': FaFileCircleExclamation,
  warehouse: FaWarehouse,
  'exclamation-triangle': FaExclamationTriangle,
  check: FaCheckCircle,
  users: FaUsers,
  truck: FaTruck,
  wrench: FaWrench,
  'arrow-up': FaArrowUp,
  'hourglass-half': FaHourglassHalf,
};

export function GestionView() {

  return (
    <div className="space-y-8 w-full">
      {/* Operational KPIs Section */}
      <section id="operational-kpi-section" className="grid grid-cols-4 gap-6">
        {operationalKPIs.map((kpi, index) => {
          const IconComponent = iconMap[kpi.icon] || FaClock;
          const StatusIcon = kpi.status.statusIcon ? iconMap[kpi.status.statusIcon] : null;
          const colorConfig = {
            orange: {
              text: 'text-orange-400',
              border: 'border-orange-500/30',
              button: 'bg-orange-600 hover:bg-orange-700',
            },
            green: {
              text: 'text-green-400',
              border: 'border-green-500/30',
              button: 'bg-green-600 hover:bg-green-700',
            },
            red: {
              text: 'text-red-400',
              border: 'border-red-500/30',
              button: 'bg-red-600 hover:bg-red-700',
            },
          };
          const colors = colorConfig[kpi.color as keyof typeof colorConfig] || colorConfig.orange;

          return (
            <div
              key={index}
              className={`bg-dark-card rounded-xl p-6 border border-dark-border ${colors.border} transition-all group cursor-pointer`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`bg-linear-to-br ${kpi.gradientFrom} ${kpi.gradientTo} p-3 rounded-xl shadow-lg group-hover:scale-105 transition-transform`}>
                  <IconComponent className="text-white text-xl" />
                </div>
                <div className="text-right">
                  <span className={`${colors.text} text-sm font-medium flex items-center`}>
                    {StatusIcon && <StatusIcon className="text-xs mr-1" />}
                    {kpi.status.label}
                  </span>
                  <span className="text-xs text-dark-text-secondary">{kpi.status.subtitle}</span>
                </div>
              </div>
              <div className={`text-3xl font-bold mb-1 ${colors.text}`}>{kpi.value}</div>
              <div className="text-dark-text-secondary text-sm">{kpi.title}</div>
              <div className={`text-xs ${colors.text} mt-2 flex items-center justify-between`}>
                <span>{kpi.footer.text}</span>
                <button className={`${colors.button} text-white px-2 py-1 rounded text-xs transition-all opacity-0 group-hover:opacity-100`}>
                  {kpi.footer.buttonText}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Construction Gantt Section */}
      <section id="construction-gantt-section" className="w-full">
        <div className="bg-dark-card rounded-xl p-6 border border-dark-border w-full">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-cyan-500 to-blue-600 p-3 rounded-xl mr-3 shadow-lg">
                <FaChartGantt className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Vue d&apos;Ensemble Chantiers</h3>
                <p className="text-xs text-dark-text-secondary">
                  Planning multi-projets avec chemin critique et prochaines livraisons
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <select className="bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-xs focus:border-blue-500 focus:outline-none text-dark-text-primary" aria-label="Filter gantt chart">
                  {ganttFilterOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center">
                <FaDownload className="mr-1" />
                Export Planning
              </button>
            </div>
          </div>
          <div className="w-full h-[400px]">
            <Plot
              data={ganttData}
              layout={ganttLayout}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>
      </section>

      {/* Cost & Notary Section */}
      <section id="cost-notary-section" className="grid grid-cols-2 gap-6">
        <div id="cost-control-widget" className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-green-500 to-teal-500 p-3 rounded-xl mr-3 shadow-lg">
                <FaGaugeHigh className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Contrôle Budgétaire Travaux</h3>
                <p className="text-xs text-dark-text-secondary">
                  Suivi consommation budget vs prévisionnel
                </p>
              </div>
            </div>
            <button className="text-blue-500 hover:text-blue-400 text-sm transition-colors">
              Détails
            </button>
          </div>
          <div className="w-full h-80">
            <Plot
              data={gaugeData}
              layout={gaugeLayout}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>

        <div id="notary-workflow-widget" className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-purple-500 to-indigo-500 p-3 rounded-xl mr-3 shadow-lg">
                <FaScaleBalanced className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Workflow Notaire</h3>
                <p className="text-xs text-dark-text-secondary">Pipeline administratif des actes de vente</p>
              </div>
            </div>
            <button className="text-purple-500 hover:text-purple-400 text-sm transition-colors">
              Voir Tout
            </button>
          </div>
          <div className="w-full h-80">
            <Plot
              data={notaryData}
              layout={notaryLayout}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </div>
      </section>

      {/* Delivery Risk Section */}
      <section id="delivery-risk-section" className="grid grid-cols-3 gap-6">
        {deliveryRiskProjects.map((project, index) => {
          const statusConfig = {
            high: {
              bg: 'from-red-500/10 to-red-600/10',
              border: 'border-red-500/30',
              hover: 'hover:from-red-500/20 hover:to-red-600/20',
              iconBg: 'bg-red-500',
              titleColor: 'text-red-300',
              valueColor: 'text-red-400',
              progressColor: 'bg-red-500',
              buttonColor: 'bg-red-500 hover:bg-red-600',
              icon: FaTriangleExclamation,
            },
            medium: {
              bg: 'from-orange-500/10 to-orange-600/10',
              border: 'border-orange-500/30',
              hover: 'hover:from-orange-500/20 hover:to-orange-600/20',
              iconBg: 'bg-orange-500',
              titleColor: 'text-orange-300',
              valueColor: 'text-orange-400',
              progressColor: 'bg-orange-500',
              buttonColor: 'bg-orange-500 hover:bg-orange-600',
              icon: FaClock,
            },
            low: {
              bg: 'from-green-500/10 to-green-600/10',
              border: 'border-green-500/30',
              hover: 'hover:from-green-500/20 hover:to-green-600/20',
              iconBg: 'bg-green-500',
              titleColor: 'text-green-300',
              valueColor: 'text-green-400',
              progressColor: 'bg-green-500',
              buttonColor: 'bg-green-500 hover:bg-green-600',
              icon: FaCheckCircle,
            },
          };
          const config = statusConfig[project.status];
          const IconComponent = config.icon;

          return (
            <div
              key={index}
              className={`bg-linear-to-br ${config.bg} border ${config.border} rounded-xl p-6 ${config.hover} transition-all`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className={`${config.iconBg} p-3 rounded-xl mr-3`}>
                    <IconComponent className="text-white text-lg" />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${config.titleColor}`}>{project.statusLabel}</h4>
                    <p className="text-xs text-dark-text-secondary">{project.name}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-dark-text-secondary">
                    {project.status === 'low' ? 'Avance' : 'Retard actuel'}
                  </span>
                  <span className={`${config.valueColor} font-medium`}>{project.delay}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-dark-text-secondary">Livraison prévue</span>
                  <span className="text-white font-medium">{project.deliveryDate}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-dark-text-secondary">
                    {project.status === 'low' ? 'Unités totales' : 'Unités impactées'}
                  </span>
                  <span className="text-white font-medium">{project.units}</span>
                </div>
                <div className="w-full bg-dark-border rounded-full h-2 mt-4">
                  <div className={`${config.progressColor} h-2 rounded-full`} style={{ width: `${project.progress}%` }}></div>
                </div>
                <div className="flex justify-between text-xs text-dark-text-secondary">
                  <span>Progression</span>
                  <span className={config.valueColor}>
                    {project.progress}% (cible: {project.target}%)
                  </span>
                </div>
              </div>
              <button className={`w-full ${config.buttonColor} text-white px-4 py-2 rounded-lg text-sm font-medium mt-4 transition-all`}>
                {project.buttonText}
              </button>
            </div>
          );
        })}
      </section>

      {/* Operational Insights Section */}
      <section id="operational-insights-section" className="grid grid-cols-2 gap-6">
        <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-indigo-500 to-purple-600 p-3 rounded-xl mr-3 shadow-lg">
                <FaLightbulb className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Recommandations Opérationnelles</h3>
                <p className="text-xs text-dark-text-secondary">
                  Actions prioritaires pour optimiser les chantiers
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            {operationalRecommendations.map((rec) => {
              const priorityConfig = {
                high: {
                  bg: 'bg-red-500/10',
                  border: 'border-red-500/20',
                  hover: 'hover:bg-red-500/20',
                  iconBg: 'bg-red-500',
                  titleColor: 'text-red-300',
                  buttonPrimary: 'bg-red-500 hover:bg-red-600',
                  buttonSecondary: 'bg-red-500/20 text-red-400 hover:bg-red-500/30',
                },
                medium: {
                  bg: 'bg-orange-500/10',
                  border: 'border-orange-500/20',
                  hover: 'hover:bg-orange-500/20',
                  iconBg: 'bg-orange-500',
                  titleColor: 'text-orange-300',
                  buttonPrimary: 'bg-orange-500 hover:bg-orange-600',
                  buttonSecondary: 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30',
                },
                low: {
                  bg: 'bg-blue-500/10',
                  border: 'border-blue-500/20',
                  hover: 'hover:bg-blue-500/20',
                  iconBg: 'bg-blue-500',
                  titleColor: 'text-blue-300',
                  buttonPrimary: 'bg-blue-500 hover:bg-blue-600',
                  buttonSecondary: 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30',
                },
              };
              const config = priorityConfig[rec.priority];

              return (
                <div key={rec.id} className={`${config.bg} border ${config.border} rounded-lg p-4 ${config.hover} transition-all`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-start">
                      <div className={`${config.iconBg} text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 shrink-0`}>
                        {rec.id === 1 ? '!' : rec.id}
                      </div>
                      <div>
                        <div className={`font-medium ${config.titleColor} mb-1`}>{rec.title}</div>
                        <p className="text-xs text-dark-text-secondary">{rec.description}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button className={`${config.buttonPrimary} text-white px-3 py-1 rounded text-xs font-medium transition-all`}>
                      {rec.actions.primary}
                    </button>
                    <button className={`${config.buttonSecondary} px-3 py-1 rounded text-xs transition-all`}>
                      {rec.actions.secondary}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="bg-linear-to-r from-teal-500 to-cyan-500 p-3 rounded-xl mr-3 shadow-lg">
                <FaHardHat className="text-white text-lg" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Ressources Chantiers</h3>
                <p className="text-xs text-dark-text-secondary">Allocation équipes et sous-traitants</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            {constructionResources.map((resource, index) => {
              const IconComponent = iconMap[resource.icon] || FaUsers;
              const colorConfig = {
                blue: {
                  icon: 'text-blue-400',
                  value: 'text-green-400',
                  gradient: 'from-blue-500 to-cyan-500',
                },
                orange: {
                  icon: 'text-orange-400',
                  value: 'text-orange-400',
                  gradient: 'from-orange-500 to-yellow-500',
                },
                purple: {
                  icon: 'text-purple-400',
                  value: 'text-green-400',
                  gradient: 'from-purple-500 to-pink-500',
                },
              };
              const color = colorConfig[resource.color as keyof typeof colorConfig] || colorConfig.blue;
              const statusColor = {
                good: 'text-green-400',
                warning: 'text-orange-400',
                optimal: 'text-green-400',
              };

              return (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center">
                      <IconComponent className={`${color.icon} mr-2`} />
                      <span className="text-sm">{resource.name}</span>
                    </div>
                    <span className={`text-sm font-medium ${color.value}`}>
                      {resource.percentage}% {resource.name === 'Matériel & Engins' ? 'Utilisation' : 'Capacité'}
                    </span>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-2">
                    <div className={`bg-linear-to-r ${color.gradient} h-2 rounded-full`} style={{ width: `${resource.percentage}%` }}></div>
                  </div>
                  <div className="flex justify-between text-xs text-dark-text-secondary mt-1">
                    <span>{resource.details}</span>
                    <span className={statusColor[resource.status]}>{resource.statusLabel}</span>
                  </div>
                </div>
              );
            })}

            <div className="bg-linear-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-lg p-3 mt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FaExclamationTriangle className="text-yellow-400 mr-2" />
                  <span className="text-sm text-yellow-300 font-medium">Alerte Ressources</span>
                </div>
              </div>
              <p className="text-xs text-dark-text-secondary mt-1">{resourceAlert.message}</p>
              <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-xs font-medium mt-2 transition-all">
                {resourceAlert.buttonText}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Admin Tracking Section */}
      <section id="admin-tracking-section" className="bg-dark-card rounded-xl p-6 border border-dark-border">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="bg-linear-to-r from-purple-500 to-indigo-500 p-3 rounded-xl mr-3 shadow-lg">
              <FaFolderOpen className="text-white text-lg" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Suivi Dossiers Administratifs</h3>
              <p className="text-xs text-dark-text-secondary">
                État des procédures légales et réglementaires par projet
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <select className="bg-dark-bg border border-dark-border rounded-lg px-3 py-1 text-xs focus:border-blue-500 focus:outline-none text-dark-text-primary" aria-label="Filter administrative files">
              {adminFileFilterOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center">
              <span className="mr-2">+</span>
              Nouveau Dossier
            </button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-6">
          {administrativeFiles.map((file, index) => {
            const statusConfig = {
              Bloqué: {
                bg: 'from-red-500/10 to-red-600/10',
                border: 'border-red-500/20',
                badge: 'bg-red-500',
              },
              'En Cours': {
                bg: 'from-orange-500/10 to-orange-600/10',
                border: 'border-orange-500/20',
                badge: 'bg-orange-500',
              },
              Conforme: {
                bg: 'from-green-500/10 to-green-600/10',
                border: 'border-green-500/20',
                badge: 'bg-green-500',
              },
            };
            const config = statusConfig[file.status as keyof typeof statusConfig] || statusConfig['En Cours'];
            const buttonConfig = {
              'Débloquer Urgent': 'bg-red-500 hover:bg-red-600',
              'Suivre Progression': 'bg-orange-500 hover:bg-orange-600',
              'Télécharger Dossier': 'bg-green-500 hover:bg-green-600',
            };
            const buttonClass = buttonConfig[file.buttonText as keyof typeof buttonConfig] || 'bg-blue-500 hover:bg-blue-600';

            const getStatusIcon = (status: string) => {
              switch (status) {
                case 'validated':
                  return FaCircleCheck;
                case 'blocked':
                  return FaCircleXmark;
                case 'in-progress':
                  return FaCircleHalfStroke;
                default:
                  return FaCircle;
              }
            };

            const getStatusColor = (status: string) => {
              switch (status) {
                case 'validated':
                  return 'text-green-400';
                case 'blocked':
                  return 'text-red-400';
                case 'in-progress':
                  return 'text-orange-400';
                default:
                  return 'text-dark-text-secondary';
              }
            };

            return (
              <div key={index} className={`bg-linear-to-br ${config.bg} border ${config.border} rounded-lg p-5`}>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-semibold">{file.name}</span>
                  <span className={`${config.badge} text-white px-3 py-1 rounded-full text-xs font-medium`}>
                    {file.status}
                  </span>
                </div>
                <div className="space-y-3">
                  {file.files.map((f, fileIndex) => {
                    const StatusIcon = getStatusIcon(f.status);
                    const statusColor = getStatusColor(f.status);

                    return (
                      <div key={fileIndex} className="flex items-center justify-between">
                        <div className="flex items-center">
                          <StatusIcon className={`${statusColor} mr-2`} />
                          <span className="text-xs text-dark-text-secondary">{f.name}</span>
                        </div>
                        <span className={`text-xs ${statusColor}`}>{f.statusText}</span>
                      </div>
                    );
                  })}
                </div>
                <button className={`w-full ${buttonClass} text-white px-4 py-2 rounded-lg text-xs font-medium mt-4 transition-all`}>
                  {file.buttonText}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

