import { FaExpand } from 'react-icons/fa6';
import Plot from 'react-plotly.js';
import type { Data, Layout, Config } from 'plotly.js';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  iconColor?: string;
  data: Data[];
  layout: Partial<Layout>;
  config?: Partial<Config>;
  height?: number;
  showFullscreen?: boolean;
}

export function ChartCard({
  title,
  subtitle,
  icon,
  iconColor = 'text-cyan-400',
  data,
  layout,
  config,
  height = 400,
  showFullscreen = false,
}: ChartCardProps) {
  const defaultConfig: Partial<Config> = {
    responsive: true,
    displayModeBar: false,
    displaylogo: false,
    ...config,
  };

  const defaultLayout: Partial<Layout> = {
    plot_bgcolor: '#0a0e27',
    paper_bgcolor: '#0a0e27',
    font: { color: '#ffffff' },
    xaxis: {
      color: '#8b92b0',
      gridcolor: '#1e2139',
    },
    yaxis: {
      color: '#8b92b0',
      gridcolor: '#1e2139',
    },
    ...layout,
  };

  return (
    <div className="bg-dark-card rounded-xl border border-dark-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold flex items-center">
            {icon && <span className={`${iconColor} mr-2`}>{icon}</span>}
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-dark-text-secondary mt-1">{subtitle}</p>
          )}
        </div>
        {showFullscreen && (
          <button className="bg-dark-bg hover:bg-dark-border border border-dark-border text-dark-text-primary px-3 py-2 rounded-lg text-xs transition-all">
            <FaExpand className="mr-1 inline" />
            Plein écran
          </button>
        )}
      </div>
      <div style={{ height: `${height}px` }}>
        <Plot
          data={data}
          layout={defaultLayout}
          config={defaultConfig}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </div>
  );
}

