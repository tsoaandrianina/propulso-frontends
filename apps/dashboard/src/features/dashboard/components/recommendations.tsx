import type { IconType } from 'react-icons';
import {
  FaArrowDown,
  FaArrowUp,
  FaBrain,
  FaChartSimple,
  FaTrophy,
  FaWandMagicSparkles,
} from 'react-icons/fa6';
import { BENCHMARKS, RECOMMENDATIONS } from '../data/recommendations';
import { FaCog } from 'react-icons/fa';

export type ColorType = 'red' | 'orange' | 'blue';

export interface Action {
  icon: IconType;
  label: string;
  primary: boolean;
}

export interface Recommendation {
  id: number;
  title: string;
  description: string;
  confidence: number;
  urgency: string;
  color: ColorType;
  actions: Action[];
  assignees: string[];
  placeholder: string;
}

export interface Benchmark {
  id: number;
  icon: IconType;
  label: string;
  value: number | string;
  marketValue: string;
  change: number;
  isPositive: boolean;
  color: 'green' | 'blue' | 'orange';
  subtitle: string;
  width: string;
}

interface RecommendationCardProps {
  recommendation: Recommendation;
  index: number;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  index,
}) => {
  const {
    title,
    description,
    confidence,
    urgency,
    color,
    actions,
    assignees,
    placeholder,
  } = recommendation;

  const colorClasses = {
    red: {
      gradient:
        'from-red-500/10 to-red-600/10 hover:from-red-500/20 hover:to-red-600/20',
      border: 'border-red-500/20',
      badge: 'bg-red-500',
      text: 'text-red-300',
      urgencyBg: 'bg-red-500/20 text-red-400',
      confidenceBg: 'bg-red-500/20',
      confidenceText: 'text-red-400',
      button: 'bg-red-500 hover:bg-red-600',
      buttonSecondary: 'bg-red-500/20 text-red-400 hover:bg-red-500/30',
      focus: 'focus:border-red-500',
    },
    orange: {
      gradient:
        'from-orange-500/10 to-orange-600/10 hover:from-orange-500/20 hover:to-orange-600/20',
      border: 'border-orange-500/20',
      badge: 'bg-orange-500',
      text: 'text-orange-300',
      urgencyBg: 'bg-orange-500/20 text-orange-400',
      confidenceBg: 'bg-orange-500/20',
      confidenceText: 'text-orange-400',
      button: 'bg-orange-500 hover:bg-orange-600',
      buttonSecondary:
        'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30',
      focus: 'focus:border-orange-500',
    },
    blue: {
      gradient:
        'from-blue-500/10 to-blue-600/10 hover:from-blue-500/20 hover:to-blue-600/20',
      border: 'border-blue-500/20',
      badge: 'bg-blue-500',
      text: 'text-blue-300',
      urgencyBg: 'bg-blue-500/20 text-blue-400',
      confidenceBg: 'bg-blue-500/20',
      confidenceText: 'text-blue-400',
      button: 'bg-blue-500 hover:bg-blue-600',
      buttonSecondary: 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30',
      focus: 'focus:border-blue-500',
    },
  };

  const classes = colorClasses[color];

  return (
    <div
      className={`bg-linear-to-r ${classes.gradient} border ${classes.border} rounded-lg p-4 transition-all group`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start">
          <div
            className={`${classes.badge} text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 flex-shrink-0`}
          >
            {index}
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <span className={`font-medium ${classes.text}`}>{title}</span>
              <div
                className={`flex items-center ${classes.confidenceBg} px-2 py-1 rounded-full`}
              >
                <FaBrain className={`${classes.confidenceText} text-xs mr-1`} />
                <span
                  className={`${classes.confidenceText} text-xs font-medium`}
                >
                  {confidence}% confiance
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-400 mb-2">{description}</p>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder={placeholder}
                className={`bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs flex-1 ${classes.focus} focus:outline-none opacity-0 group-hover:opacity-100 transition-all`}
              />
              <select
                className={`bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs ${classes.focus} focus:outline-none opacity-0 group-hover:opacity-100 transition-all`}
              >
                <option>Assigner à...</option>
                {assignees.map((assignee, idx) => (
                  <option key={idx}>{assignee}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <span
          className={`${classes.urgencyBg} px-2 py-1 rounded text-xs font-bold whitespace-nowrap`}
        >
          {urgency}
        </span>
      </div>
      <div className="flex space-x-2">
        {actions.map((action, idx) => {
          const Icon = action.icon;
          const buttonClass = action.primary
            ? `${classes.button} text-white`
            : idx === 1
              ? classes.buttonSecondary
              : 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white';

          return (
            <button
              key={idx}
              className={`flex items-center ${buttonClass} px-4 py-2 rounded-lg text-xs font-medium transition-all`}
            >
              <Icon className="mr-1" />
              {action.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface BenchmarkMetricProps {
  metric: Benchmark;
}

const BenchmarkMetric: React.FC<BenchmarkMetricProps> = ({ metric }) => {
  const {
    icon: Icon,
    label,
    value,
    marketValue,
    change,
    isPositive,
    color,
    subtitle,
    width,
  } = metric;

  const colorClasses: Record<
    'green' | 'blue' | 'orange',
    Record<string, string>
  > = {
    green: {
      gradient: 'from-green-500 to-emerald-500',
      text: 'text-green-400',
      bg: 'bg-green-500',
    },
    blue: {
      gradient: 'from-blue-500 to-cyan-500',
      text: 'text-blue-400',
      bg: 'bg-blue-500',
    },
    orange: {
      gradient: 'from-orange-500 to-red-500',
      text: 'text-orange-400',
      bg: 'bg-orange-500',
    },
  };

  const classes = colorClasses[color];
  const ArrowIcon = isPositive ? FaArrowUp : FaArrowDown;

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center space-x-2">
          <Icon className={`${classes.text} text-sm`} />
          <span className="text-sm">{label}</span>
        </div>
        <div className="flex items-center space-x-1">
          <ArrowIcon className={`${classes.text} text-xs`} />
          <span className={`text-sm font-medium ${classes.text}`}>
            {isPositive ? '+' : ''}
            {change}%
          </span>
        </div>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-3 relative">
        <div
          className={`bg-linear-to-r ${classes.gradient} h-3 rounded-full relative`}
          style={{ width }}
        >
          <div className="absolute right-0 top-0 w-1 h-3 bg-white rounded-full shadow-lg"></div>
          <div
            className={`absolute -top-6 -right-2 ${classes.bg} text-white px-2 py-1 rounded text-xs font-bold whitespace-nowrap`}
          >
            {typeof value === 'number' ? `${value}%` : value}
          </div>
        </div>
      </div>
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>Marché: {marketValue}</span>
        <span className={classes.text}>{subtitle}</span>
      </div>
    </div>
  );
};

const AIRecommendations: React.FC = () => {
  return (
    <div className="col-span-2 bg-dark-card rounded-xl p-6 border border-dark-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-linear-to-r from-indigo-500 to-purple-600 p-3 rounded-xl mr-3 shadow-lg">
            <FaWandMagicSparkles className="text-white text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Recommandations IA</h3>
            <p className="text-xs text-gray-400">
              Actions intelligentes priorisées par impact et urgence
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="bg-linear-to-r from-indigo-500/20 to-purple-600/20 text-indigo-400 px-3 py-1 rounded-full text-xs font-medium">
            ⚡ Propulsé par IA
          </span>
          <button className="flex items-center bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg text-xs transition-colors">
            <FaCog className="mr-1" />
            Paramètres
          </button>
        </div>
      </div>
      <div className="space-y-4">
        {RECOMMENDATIONS.map((rec, idx) => (
          <RecommendationCard
            key={rec.id}
            recommendation={rec}
            index={idx + 1}
          />
        ))}
      </div>
    </div>
  );
};

const MarketBenchmark: React.FC = () => {
  return (
    <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-linear-to-r from-teal-500 to-cyan-500 p-3 rounded-xl mr-3 shadow-lg">
            <FaChartSimple className="text-white text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Benchmark Marché            </h3>
            <p className="text-xs text-gray-400">Performance vs secteur</p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <FaTrophy className="text-yellow-400 text-sm" />
          <span className="text-xs text-yellow-400 font-medium">Top 10%</span>
        </div>
      </div>
      <div className="space-y-6">
        {BENCHMARKS.map((benchmark) => (
          <BenchmarkMetric key={benchmark.id} metric={benchmark} />
        ))}
      </div>
    </div>
  );
};

export const NextActionSection: React.FC = () => {
  return (
    <section className="grid grid-cols-3 gap-6 mb-8">
      <AIRecommendations />
      <MarketBenchmark />
    </section>
  );
};
