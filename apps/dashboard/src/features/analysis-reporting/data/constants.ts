import type { Data } from 'plotly.js';

// Financial Pulse Metrics
export const financialPulseMetrics = {
  securedRevenue: {
    title: 'Revenu Total Sécurisé',
    value: '12,5M €',
    trend: {
      direction: 'up' as const,
      value: '+18,3%',
      label: 'vs T3',
      color: 'text-green-400',
    },
    sparkline: {
      x: ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
      y: [9.8, 10.2, 10.5, 11.2, 11.8, 12.5],
      color: '#22c55e',
      fillColor: 'rgba(34, 197, 94, 0.1)',
    },
  },
  salesVelocity: {
    title: 'Vélocité des Ventes',
    value: '3,2',
    subtitle: 'unités/mois',
    trend: {
      direction: 'up' as const,
      value: '+0,4',
      label: 'vs T3',
      color: 'text-green-400',
    },
    sparkline: {
      x: ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
      y: [2.5, 2.7, 2.8, 2.9, 3.0, 3.2],
      color: '#3b82f6',
      fillColor: 'rgba(59, 130, 246, 0.1)',
    },
  },
  discountRate: {
    title: 'Taux de Remise Moyen',
    value: '1,8%',
    subtitle: 'marge de négociation',
    trend: {
      direction: 'down' as const,
      value: '-0,3%',
      label: 'vs T3',
      color: 'text-orange-400',
    },
    sparkline: {
      x: ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
      y: [2.4, 2.3, 2.1, 2.0, 1.9, 1.8],
      color: '#f97316',
      fillColor: 'rgba(249, 115, 22, 0.1)',
    },
  },
  cashflow: {
    title: 'Flux de Trésorerie Chantier',
    value: '-4,0M €',
    subtitle: 'dépenses ce trimestre',
    trend: {
      direction: 'down' as const,
      value: '-1,2M €',
      label: 'vs T3',
      color: 'text-red-400',
    },
    sparkline: {
      x: ['Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
      y: [-2.8, -3.1, -3.5, -3.8, -4.2, -4.0],
      color: '#ef4444',
      fillColor: 'rgba(239, 68, 68, 0.1)',
    },
  },
};

// Stock Depletion Chart Data
export const stockDepletionData: Data[] = [
  {
    x: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
    y: [198, 195, 189, 181, 172, 160, 145, 128, 105, 78, 45, 12],
    type: 'scatter',
    mode: 'lines',
    name: 'Rythme de Vente Cible',
    line: { color: '#8b92b0', width: 2, dash: 'dash' },
  },
  {
    x: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
    y: [198, 192, 183, 172, 158, 142, 124, 104, 82, 58, 32, 8],
    type: 'scatter',
    mode: 'lines',
    name: 'Ventes Réelles',
    line: { color: '#06b6d4', width: 3 },
    fill: 'tozeroy',
    fillcolor: 'rgba(6, 182, 212, 0.1)',
  },
];

export const stockDepletionSubtitle = "Fin de commercialisation projetée : Juin 2025";

// Inventory Aging Chart Data
export const inventoryAgingData: Data[] = [
  {
    x: [
      'Stock Frais<br>(<30 jours)',
      'Récent<br>(30-90 jours)',
      'Mature<br>(90-180 jours)',
      'Stock Ancien<br>(>180 jours)',
    ],
    y: [42, 28, 15, 8],
    type: 'bar',
    marker: {
      color: ['#22c55e', '#3b82f6', '#f97316', '#ef4444'],
    },
    text: ['42 unités', '28 unités', '15 unités', '8 unités'],
    textposition: 'outside',
    textfont: { color: '#ffffff' },
  },
];

// Marketing ROI Chart Data
export const marketingROIData: Data[] = [
  {
    x: [12500, 18200, 8900, 22400, 15600],
    y: ['Google Ads', 'Facebook', 'Instagram', 'Panneaux', 'Recommandations'],
    type: 'bar',
    orientation: 'h',
    marker: {
      color: ['#22c55e', '#3b82f6', '#a855f7', '#ef4444', '#f97316'],
    },
    text: [
      '12,5k €/vente',
      '18,2k €/vente',
      '8,9k €/vente',
      '22,4k €/vente',
      '15,6k €/vente',
    ],
    textposition: 'outside',
    textfont: { color: '#ffffff' },
  },
];

// Conversion Funnel Data
export const conversionFunnelData = {
  leads: {
    label: 'Leads',
    value: 1245,
    percentage: 100,
  },
  visits: {
    label: 'Visites',
    value: 398,
    percentage: 32,
    conversionRate: 32,
  },
  contracts: {
    label: 'Contrats Signés',
    value: 79,
    percentage: 6.3,
    conversionRate: 20,
  },
  globalConversion: '6,3%',
};

// Typology Performance Data
export const typologyPerformanceData = [
  {
    name: 'T2 (2 pièces)',
    sold: '78% Vendus',
    soldColor: 'text-green-400',
    average: 'Moy : 285k € · 24 unités',
    percentage: 78,
    gradient: 'from-green-500 to-green-600',
  },
  {
    name: 'T3 (3 pièces)',
    sold: '62% Vendus',
    soldColor: 'text-blue-400',
    average: 'Moy : 385k € · 42 unités',
    percentage: 62,
    gradient: 'from-blue-500 to-blue-600',
  },
  {
    name: 'T4 (4 pièces)',
    sold: '45% Vendus',
    soldColor: 'text-orange-400',
    average: 'Moy : 520k € · 18 unités',
    percentage: 45,
    gradient: 'from-orange-500 to-orange-600',
  },
  {
    name: 'Penthouse',
    sold: '20% Vendus',
    soldColor: 'text-red-400',
    average: 'Moy : 890k € · 5 unités',
    percentage: 20,
    gradient: 'from-red-500 to-red-600',
  },
];

// Market Comparison Data
export const marketComparisonData = [
  {
    label: 'Prix Moyen/m²',
    value: '4 850 €',
    change: '+12% vs marché',
    changeColor: 'text-green-400',
    width: 82,
    gradient: 'from-teal-500 to-cyan-500',
    market: 'Marché : 4 330 €',
  },
  {
    label: 'Vélocité des Ventes',
    value: '3,2 u/m',
    change: '+0,8 vs marché',
    changeColor: 'text-green-400',
    width: 68,
    gradient: 'from-blue-500 to-purple-500',
    market: 'Marché : 2,4 u/m',
  },
  {
    label: 'Délai de Vente',
    value: '42 jours',
    change: '-18 jours vs marché',
    changeColor: 'text-green-400',
    width: 70,
    gradient: 'from-green-500 to-emerald-500',
    market: 'Marché : 60 jours',
  },
];

export const marketComparisonStatus = {
  title: 'Statut Performance',
  description: 'Votre projet surpasse la moyenne du marché de 24% sur tous les indicateurs clés',
};

// Program Breakdown Data
export const programBreakdownData = [
  {
    name: 'Skyline Towers',
    location: 'Centre-Ville',
    total: 89,
    sold: 58,
    reserved: 12,
    available: 19,
    revenue: '7,2M €',
    completion: 65,
    status: 'Conforme',
    statusColor: 'bg-green-500/20 text-green-400',
    progressColor: 'from-green-500 to-green-600',
  },
  {
    name: 'Marina Heights',
    location: 'Front de Mer',
    total: 64,
    sold: 42,
    reserved: 8,
    available: 14,
    revenue: '4,8M €',
    completion: 66,
    status: 'Fort',
    statusColor: 'bg-blue-500/20 text-blue-400',
    progressColor: 'from-blue-500 to-blue-600',
  },
  {
    name: 'Garden District',
    location: 'Périphérie',
    total: 45,
    sold: 18,
    reserved: 5,
    available: 22,
    revenue: '2,1M €',
    completion: 40,
    status: 'À Surveiller',
    statusColor: 'bg-orange-500/20 text-orange-400',
    progressColor: 'from-orange-500 to-orange-600',
  },
];

// Period Options
export const periodOptions = [
  'Ce Trimestre',
  'Année en Cours',
  '12 Derniers Mois',
  'Période Personnalisée',
];

