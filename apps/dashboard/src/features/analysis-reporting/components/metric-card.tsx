import type { IconType } from 'react-icons';
import { FaArrowDown, FaArrowUp } from 'react-icons/fa6';
import Plot from 'react-plotly.js';
import type { Data, Layout, Config } from 'plotly.js';

interface MetricCardProps {
  title: string;
  icon: IconType;
  iconColor: string;
  value: string;
  subtitle?: string;
  trend?: {
    direction: 'up' | 'down';
    value: string;
    label: string;
    color: string;
  };
  sparklineData?: {
    x: string[];
    y: number[];
    color: string;
    fillColor: string;
  };
}

export function MetricCard({
  title,
  icon: Icon,
  iconColor,
  value,
  subtitle,
  trend,
  sparklineData,
}: MetricCardProps) {
  const TrendIcon = trend?.direction === 'up' ? FaArrowUp : FaArrowDown;

  const sparklineLayout: Partial<Layout> = sparklineData
    ? {
        margin: { t: 0, r: 0, b: 0, l: 0 },
        xaxis: { visible: false },
        yaxis: { visible: false },
        plot_bgcolor: 'rgba(0,0,0,0)',
        paper_bgcolor: 'rgba(0,0,0,0)',
        showlegend: false,
      }
    : undefined;

  const sparklineConfig: Partial<Config> = {
    responsive: true,
    displayModeBar: false,
    displaylogo: false,
  };

  const sparklinePlotData: Data[] = sparklineData
    ? [
        {
          x: sparklineData.x,
          y: sparklineData.y,
          type: 'scatter',
          mode: 'lines',
          line: { color: sparklineData.color, width: 2 },
          fill: 'tozeroy',
          fillcolor: sparklineData.fillColor,
        },
      ]
    : [];

  return (
    <div className="bg-dark-card rounded-xl border border-dark-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-dark-text-secondary">{title}</div>
        <Icon className={iconColor} />
      </div>
      <div className={`text-3xl font-bold mb-2 ${iconColor}`}>{value}</div>
      {subtitle && (
        <div className="text-sm text-dark-text-secondary mb-2">{subtitle}</div>
      )}
      {trend && (
        <div className="flex items-center text-sm">
          <span className={`${trend.color} flex items-center`}>
            <TrendIcon className="text-xs mr-1" />
            {trend.value}
          </span>
          <span className="text-dark-text-secondary ml-2">{trend.label}</span>
        </div>
      )}
      {sparklineData && (
        <div className="mt-4" style={{ height: '50px' }}>
          <Plot
            data={sparklinePlotData}
            layout={sparklineLayout}
            config={sparklineConfig}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
      )}
    </div>
  );
}

