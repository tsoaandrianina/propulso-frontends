import { ChartCard } from './chart-card';
import { stockDepletionData, stockDepletionSubtitle } from '../data/constants';

export function StockDepletionSection() {
  const layout = {
    title: { text: '', font: { size: 16 } },
    xaxis: {
      title: 'Mois',
      color: '#8b92b0',
      gridcolor: '#1e2139',
    },
    yaxis: {
      title: 'Unités Disponibles',
      color: '#8b92b0',
      gridcolor: '#1e2139',
    },
    margin: { t: 20, r: 20, b: 60, l: 60 },
    showlegend: true,
    legend: {
      x: 0.02,
      y: 0.98,
      bgcolor: 'rgba(20, 24, 41, 0.8)',
      bordercolor: '#1e2139',
      borderwidth: 1,
      font: { color: '#ffffff' },
    },
  };

  return (
    <section className="mb-8">
      <ChartCard
        title="Prévision d'Épuisement du Stock"
        subtitle={stockDepletionSubtitle}
        icon={<i className="fa-solid fa-chart-area"></i>}
        iconColor="text-cyan-400"
        data={stockDepletionData}
        layout={layout}
        height={400}
        showFullscreen
      />
    </section>
  );
}

