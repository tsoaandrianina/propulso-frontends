import { ChartCard } from './chart-card';
import { inventoryAgingData, marketingROIData } from '../data/constants';

export function SecondaryMetricsSection() {
  const inventoryAgingLayout = {
    title: { text: '', font: { size: 16 } },
    xaxis: {
      color: '#8b92b0',
      gridcolor: '#1e2139',
    },
    yaxis: {
      title: "Nombre d'Unités",
      color: '#8b92b0',
      gridcolor: '#1e2139',
    },
    margin: { t: 20, r: 20, b: 80, l: 60 },
  };

  const marketingROILayout = {
    title: { text: '', font: { size: 16 } },
    xaxis: {
      title: 'Coût par Vente (€)',
      color: '#8b92b0',
      gridcolor: '#1e2139',
    },
    yaxis: {
      color: '#8b92b0',
    },
    margin: { t: 20, r: 100, b: 60, l: 120 },
  };

  return (
    <section>
      <div className="grid grid-cols-2 gap-6">
        <ChartCard
          title="Vieillissement du Stock"
          subtitle="Analyse de la fraîcheur du stock"
          icon={<i className="fa-solid fa-clock-rotate-left"></i>}
          iconColor="text-purple-400"
          data={inventoryAgingData}
          layout={inventoryAgingLayout}
          height={350}
        />
        <ChartCard
          title="ROI Marketing"
          subtitle="Coût par vente par canal"
          icon={<i className="fa-solid fa-bullseye"></i>}
          iconColor="text-green-400"
          data={marketingROIData}
          layout={marketingROILayout}
          height={350}
        />
      </div>
    </section>
  );
}

