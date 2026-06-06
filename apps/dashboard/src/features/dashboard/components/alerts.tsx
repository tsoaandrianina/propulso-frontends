import { useDashboardAlertsQuery } from '@/hooks/api/query/use-dashboard-alerts';
import type { IconType } from 'react-icons';
import { FaExclamationTriangle } from 'react-icons/fa';
import { FaClock, FaFire, FaRobot } from 'react-icons/fa6';
import type { DashboardAlertResponse } from '../services';

export type AlertSeverity = 'critical' | 'warning' | 'success' | 'info';

export interface AlertData {
  id: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  count?: number;
  buttonText: string;
  icon?: IconType;
  onAction?: () => void;
}

interface AlertColors {
  gradient: string;
  borderColor: string;
  iconColor: string;
  textColor: string;
  buttonColor: string;
  buttonHoverColor: string;
}

interface AlertsSectionProps {
  onAlertAction?: (alertId: string) => void;
  customSeverityConfig?: Record<AlertSeverity, Partial<AlertColors>>;
}

const defaultSeverityColors: Record<AlertSeverity, AlertColors> = {
  critical: {
    gradient: 'from-red-400/20 to-red-600/10',
    borderColor: 'border-red-500/30',
    iconColor: 'text-red-400',
    textColor: 'text-red-300',
    buttonColor: 'bg-red-500',
    buttonHoverColor: 'hover:bg-red-600',
  },
  warning: {
    gradient: 'from-orange-500/20 to-orange-600/10',
    borderColor: 'border-orange-500/30',
    iconColor: 'text-orange-400',
    textColor: 'text-orange-300',
    buttonColor: 'bg-orange-500',
    buttonHoverColor: 'hover:bg-orange-600',
  },
  success: {
    gradient: 'from-green-500/20 to-green-600/10',
    borderColor: 'border-green-500/30',
    iconColor: 'text-green-400',
    textColor: 'text-green-300',
    buttonColor: 'bg-green-500',
    buttonHoverColor: 'hover:bg-green-600',
  },
  info: {
    gradient: 'from-blue-500/20 to-blue-600/10',
    borderColor: 'border-blue-500/30',
    iconColor: 'text-blue-400',
    textColor: 'text-blue-300',
    buttonColor: 'bg-blue-500',
    buttonHoverColor: 'hover:bg-blue-600',
  },
};

const defaultSeverityIcons: Record<AlertSeverity, IconType> = {
  critical: FaExclamationTriangle,
  warning: FaClock,
  success: FaFire,
  info: FaRobot,
};

const ALERT_CONFIG: Record<
  DashboardAlertResponse['type'],
  { title: string; description: (count: number) => string; severity: AlertSeverity }
> = {
  STOCK_AT_RISK: {
    title: 'Stock à Risque',
    description: (n) => `${n} programme${n > 1 ? 's' : ''} avec stock insuffisant`,
    severity: 'warning',
  },
  SLOW_SALES: {
    title: 'Ventes Lentes',
    description: (n) => `${n} lead${n > 1 ? 's' : ''} inactif${n > 1 ? 's' : ''} depuis +14j`,
    severity: 'warning',
  },
  HOT_LEADS: {
    title: 'Leads Chauds',
    description: (n) => `${n} lead${n > 1 ? 's' : ''} en phase de conversion`,
    severity: 'success',
  },
  NEXT_ACTION: {
    title: 'Prochaine Action',
    description: (n) => `${n} action${n > 1 ? 's' : ''} prévue${n > 1 ? 's' : ''} dans les 3 prochains jours`,
    severity: 'info',
  },
};

function toAlertData(alert: DashboardAlertResponse): AlertData {
  const config = ALERT_CONFIG[alert.type];
  return {
    id: alert.type,
    severity: config.severity,
    title: config.title,
    description: config.description(alert.count),
    count: alert.count,
    buttonText: 'Voir',
  };
}

interface AlertCardProps {
  alert: AlertData;
  customIcon?: IconType;
  customColors?: AlertColors;
}

const AlertCard: React.FC<AlertCardProps> = ({ alert, customIcon, customColors }) => {
  const colors = customColors || defaultSeverityColors[alert.severity];
  const Icon = customIcon || alert.icon || defaultSeverityIcons[alert.severity];

  return (
    <div className={`bg-linear-to-r ${colors.gradient} border ${colors.borderColor} rounded-lg p-4`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center flex-1 min-w-0">
          <Icon className={`${colors.iconColor} mr-3 shrink-0`} size={16} />
          <div className="flex-1 min-w-0">
            <div className={`font-medium ${colors.textColor} text-sm truncate`}>
              {alert.title}
            </div>
            <div className="text-xs text-gray-400 truncate">{alert.description}</div>
          </div>
        </div>
        <button
          onClick={alert.onAction}
          className={`${colors.buttonColor} ${colors.buttonHoverColor} text-white px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 ml-2`}
          aria-label={`${alert.buttonText} for ${alert.title}`}
        >
          {alert.buttonText}
        </button>
      </div>
    </div>
  );
};

export const AlertCardSkeleton: React.FC = () => {
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="flex items-center flex-1">
          <div className="w-5 h-5 bg-gray-700 rounded mr-3" />
          <div className="flex-1">
            <div className="h-4 bg-gray-700 rounded w-24 mb-2" />
            <div className="h-3 bg-gray-700 rounded w-32" />
          </div>
        </div>
        <div className="w-16 h-7 bg-gray-700 rounded ml-2" />
      </div>
    </div>
  );
};


export const AlertsSection: React.FC<AlertsSectionProps> = ({
  onAlertAction,
  customSeverityConfig,
}) => {
  const { data, isLoading } = useDashboardAlertsQuery();

  const getSeverityColors = (severity: AlertSeverity): AlertColors => {
    if (customSeverityConfig?.[severity]) {
      return { ...defaultSeverityColors[severity], ...customSeverityConfig[severity] };
    }
    return defaultSeverityColors[severity];
  };

  const handleAlertAction = (alert: AlertData) => {
    if (alert.onAction) alert.onAction();
    if (onAlertAction) onAlertAction(alert.id);
  };

  return (
    <section
      id="alerts-section"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
      role="region"
      aria-label="Alert notifications"
    >
      {isLoading
        ? Array.from({ length: 4 }).map((_, i) => <AlertCardSkeleton key={i} />)
        : Object.keys(ALERT_CONFIG).map((type) => {
            const raw = data?.find((a) => a.type === type);
            const alert = toAlertData(
              raw ?? { type: type as DashboardAlertResponse['type'], severity: 'INFO', count: 0, items: [] }
            );
            return (
              <AlertCard
                key={alert.id}
                alert={{ ...alert, onAction: () => handleAlertAction(alert) }}
                customColors={getSeverityColors(alert.severity)}
              />
            );
          })}
    </section>
  );
};
