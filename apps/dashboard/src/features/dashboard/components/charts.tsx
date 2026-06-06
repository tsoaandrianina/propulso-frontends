import Plot from 'react-plotly.js';
import {
  cashflowData,
  cashflowLayout,
  plotConfig,
  funnelData,
  funnelLayout,
  typologyData,
  typologyLayout,
} from '../data/charts';

export const SalesPerformanceChart = () => {
  return (
    <div
      id="sales-chart"
      className="bg-dark-card rounded-xl p-6 border border-dark-border"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Suivi Trésorerie</h3>
        <div className="flex items-center space-x-2">
          <div className="flex bg-dark-bg rounded-lg border border-dark-border p-1">
            <button
              id="cashflow-toggle"
              className="chart-toggle bg-blue-600 text-white px-3 py-1 rounded text-xs font-medium transition-all"
            >
              Trésorerie
            </button>
            <button
              id="velocity-toggle"
              className="chart-toggle text-dark-text-secondary hover:text-white px-3 py-1 rounded text-xs font-medium transition-all"
            >
              Vélocité Ventes
            </button>
          </div>
          <select aria-label="Sélectionner un programme" className="bg-dark-bg border border-dark-border rounded-lg px-3 py-1 text-xs focus:border-blue-500 focus:outline-none text-dark-text-primary">
            <option>Tous Programmes</option>
            <option>Skyline Towers</option>
            <option>Garden Residences</option>
            <option>Marina Heights</option>
          </select>
        </div>
      </div>
      <div id="sales-chart-container" className="h-72">
        <div className="h-72">
          <Plot
            data={cashflowData}
            layout={cashflowLayout}
            config={plotConfig}
            style={{ width: '100%' }}
          />
        </div>
      </div>
    </div>
  );
};

export const LeadsBySourceChart = () => {
  return (
    <div
      id="leads-chart"
      className="bg-dark-card rounded-xl p-6 border border-dark-border"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Tunnel de Vente</h3>
        <select aria-label="Sélectionner une période" className="bg-dark-bg border border-dark-border rounded-lg px-3 py-1 text-xs focus:border-blue-500 focus:outline-none">
          <option>Ce Mois</option>
          <option>3 Derniers Mois</option>
          <option>Année en Cours</option>
        </select>
      </div>
      <div id="leads-chart-container" className="h-72">
        <div className="h-[200px]">
          <Plot
            data={funnelData}
            layout={funnelLayout}
            config={plotConfig}
            style={{ width: '100%' }}
          />
        </div>
      </div>
    </div>
  );
};

export const SalesByTypologyChart = () => {
  return (
    <div
      id="typology-chart"
      className="bg-dark-card rounded-xl p-6 border border-dark-border"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Ventes par Typologie </h3>
        <select aria-label="Sélectionner une période" className="bg-dark-bg border border-dark-border rounded-lg px-3 py-1 text-xs focus:border-blue-500 focus:outline-none">
          <option>Ce Mois</option>
          <option>3 Derniers Mois</option>
          <option>Comparer Périodes</option>
        </select>
      </div>
      <div id="typology-chart-container" className="h-72">
        <Plot
          data={typologyData}
          layout={typologyLayout}
          config={plotConfig}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
};

const ChartsSection: React.FC = () => {
  return (
    <section id="charts-section" className="grid grid-cols-3 gap-6 mb-8">
      <SalesPerformanceChart />
      <LeadsBySourceChart />
      <SalesByTypologyChart />
    </section>
  );
};

export default ChartsSection;
