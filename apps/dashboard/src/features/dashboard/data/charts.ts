import type { Data, Layout, Config } from 'plotly.js';

export const cashflowData: Data[] = [
  {
    x: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
    y: [320, 450, 380, 520, 480, 610],
    name: 'Encaissements Prévus',
    type: 'scatter',
    mode: 'lines',
    line: { color: '#3b82f6', width: 3 },
  },
  {
    x: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
    y: [280, 420, 360, 490, 510, 580],
    name: 'Encaissements Réels',
    type: 'scatter',
    mode: 'lines',
    line: { color: '#10b981', width: 3 },
  },
];

export const cashflowLayout: Partial<Layout> = {
  margin: { t: 20, r: 20, b: 40, l: 50 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#8b92b0' },
  xaxis: { gridcolor: '#1e2139' },
  yaxis: { gridcolor: '#1e2139' },
  showlegend: true,
  legend: { x: 0, y: 1.1, orientation: 'h' },
  height: 288,
};

const initialValue = 1560;
const xValues = [1560, 892, 312];

const formattedText = xValues.map((value) => {
  const percentage = (value / initialValue) * 100;
  return `${value}<br>${percentage.toFixed(0)}%`;
});

export const funnelData: Data[] = [
  {
    type: 'funnel',
    y: ['Leads', 'Visites', 'Contrats Signés'],
    x: xValues,
    text: formattedText,
    textinfo: 'text',

    textposition: 'inside',
    marker: {
      color: ['#3b82f6', '#6366f1', '#10b981'],
      line: { color: '#8b92b0', width: 2 },
    },
  },
];
export const funnelLayout: Partial<Layout> = {
  margin: { t: 20, r: 20, b: 40, l: 80 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#ffffff', size: 12 },
  showlegend: false,
  height: 288,
};

export const plotConfig: Partial<Config> = {
  responsive: true,
  displayModeBar: false,
  displaylogo: false,
};

export const typologyData: Data[] = [
  {
    x: ['T1', 'T2', 'T3', 'T4', 'Penthouse'],
    y: [12, 28, 35, 18, 7],
    type: 'bar',
    marker: {
      color: ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'],
    },
  },
];

export const typologyLayout: Partial<Layout> = {
  margin: { t: 20, r: 20, b: 40, l: 50 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#8b92b0' },
  xaxis: { gridcolor: '#1e2139' },
  yaxis: { gridcolor: '#1e2139', title: { text: 'Unités Vendues' } },
  showlegend: false,
  height: 288,
};
