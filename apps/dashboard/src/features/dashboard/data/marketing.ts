import type { Data, Layout } from 'plotly.js';

// AI Insight Banner
export interface AIInsight {
  badge: string;
  title: string;
  description: string;
  applyButtonText: string;
  ignoreButtonText: string;
}

export const aiInsight: AIInsight = {
  badge: 'IA Insight',
  title: 'Instagram Ads : CPA augmenté de 15% cette semaine',
  description: 'Recommandation : Transférer le budget vers Google Search (+5% ROI). Économies potentielles : 1 200€/mois',
  applyButtonText: 'Appliquer',
  ignoreButtonText: 'Ignorer',
};

// North Star Metrics
export interface NorthStarMetric {
  icon: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  hoverBorderColor: string;
  title: string;
  value: string;
  subtitle?: string;
  footer?: {
    text: string;
    icon?: string;
  };
  status?: {
    label: string;
    icon?: string;
    subtitle?: string;
  };
  progress?: {
    percentage: number;
    strokeDasharray: string;
    strokeDashoffset: number;
  };
  color: string;
}

export const northStarMetrics: NorthStarMetric[] = [
  {
    icon: 'wallet',
    gradientFrom: 'from-blue-600/20',
    gradientTo: 'to-blue-800/20',
    borderColor: 'border-blue-500/50',
    hoverBorderColor: 'hover:border-blue-400',
    title: 'Budget Marketing',
    value: '12 450€',
    subtitle: 'sur 15 000€ alloués',
    progress: {
      percentage: 80,
      strokeDasharray: '213.63',
      strokeDashoffset: 42.73,
    },
    color: 'blue',
  },
  {
    icon: 'euro-sign',
    gradientFrom: 'from-green-600/20',
    gradientTo: 'to-green-800/20',
    borderColor: 'border-green-500/50',
    hoverBorderColor: 'hover:border-green-400',
    title: 'CPL Global',
    value: '42,00€',
    status: {
      label: 'Objectif < 50€',
      icon: 'bullseye',
    },
    footer: {
      text: '-8€ vs mois dernier',
      icon: 'arrow-down',
    },
    color: 'green',
  },
  {
    icon: 'user-check',
    gradientFrom: 'from-purple-600/20',
    gradientTo: 'to-purple-800/20',
    borderColor: 'border-purple-500/50',
    hoverBorderColor: 'hover:border-purple-400',
    title: 'Total Leads Qualifiés',
    value: '156',
    status: {
      label: 'Qualifiés',
      icon: 'star',
      subtitle: 'Score > 70',
    },
    footer: {
      text: '+23 cette semaine',
      icon: 'arrow-up',
    },
    color: 'purple',
  },
  {
    icon: 'chart-line',
    gradientFrom: 'from-orange-600/20',
    gradientTo: 'to-orange-800/20',
    borderColor: 'border-orange-500/50',
    hoverBorderColor: 'hover:border-orange-400',
    title: 'ROI Marketing',
    value: '14x',
    status: {
      label: 'Performance',
      icon: 'fire',
      subtitle: 'Revenu / Dépenses',
    },
    footer: {
      text: '174 400€ générés',
      icon: 'trophy',
    },
    color: 'orange',
  },
];

// Attribution Chart Data
export const attributionData: Data[] = [
  {
    x: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    y: [10, 12, 13, 13],
    name: 'Google Ads',
    type: 'scatter',
    mode: 'lines',
    fill: 'tonexty',
    line: { width: 0 },
    fillcolor: 'rgba(66, 133, 244, 0.4)',
    stackgroup: 'one',
  },
  {
    x: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    y: [8, 9, 7, 8],
    name: 'Facebook Ads',
    type: 'scatter',
    mode: 'lines',
    fill: 'tonexty',
    line: { width: 0 },
    fillcolor: 'rgba(24, 119, 242, 0.4)',
    stackgroup: 'one',
  },
  {
    x: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    y: [5, 8, 9, 6],
    name: 'Instagram',
    type: 'scatter',
    mode: 'lines',
    fill: 'tonexty',
    line: { width: 0 },
    fillcolor: 'rgba(225, 48, 108, 0.4)',
    stackgroup: 'one',
  },
  {
    x: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    y: [7, 8, 10, 10],
    name: 'Portails Immo',
    type: 'scatter',
    mode: 'lines',
    fill: 'tonexty',
    line: { width: 0 },
    fillcolor: 'rgba(255, 107, 53, 0.4)',
    stackgroup: 'one',
  },
  {
    x: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    y: [3, 3, 4, 3],
    name: 'Walk-ins',
    type: 'scatter',
    mode: 'lines',
    fill: 'tonexty',
    line: { width: 0 },
    fillcolor: 'rgba(102, 126, 234, 0.4)',
    stackgroup: 'one',
  },
];

export const attributionLayout: Partial<Layout> = {
  margin: { t: 20, r: 20, b: 60, l: 60 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#8b92b0', size: 11 },
  xaxis: {
    gridcolor: '#1e2139',
    title: { text: 'Période' },
  },
  yaxis: {
    gridcolor: '#1e2139',
    title: { text: 'Nombre de Leads' },
  },
  showlegend: true,
  legend: {
    x: 0,
    y: 1.15,
    orientation: 'h',
    bgcolor: '#141829',
    bordercolor: '#1e2139',
    borderwidth: 1,
  },
  hovermode: 'x unified',
};

// Channel Stats
export interface ChannelStat {
  name: string;
  channelClass: string;
  leads: number;
  trend: {
    value: string;
    color: 'green' | 'orange' | 'red' | 'gray';
  };
}

export const channelStats: ChannelStat[] = [
  {
    name: 'Google Ads',
    channelClass: 'channel-google',
    leads: 48,
    trend: {
      value: '+12% cette semaine',
      color: 'green',
    },
  },
  {
    name: 'Facebook Ads',
    channelClass: 'channel-facebook',
    leads: 32,
    trend: {
      value: '-5% cette semaine',
      color: 'orange',
    },
  },
  {
    name: 'Instagram',
    channelClass: 'channel-instagram',
    leads: 28,
    trend: {
      value: '-15% cette semaine',
      color: 'red',
    },
  },
  {
    name: 'Portails Immo',
    channelClass: 'channel-portals',
    leads: 35,
    trend: {
      value: '+8% cette semaine',
      color: 'green',
    },
  },
  {
    name: 'Walk-ins',
    channelClass: 'channel-walkin',
    leads: 13,
    trend: {
      value: 'Stable',
      color: 'gray',
    },
  },
];

// Campaign
export interface Campaign {
  name: string;
  platform: string;
  duration: string;
  status: 'active' | 'paused';
  statusColor: string;
  metrics: {
    expenses: string;
    leads: number;
    cpl: string;
    cplColor: 'green' | 'yellow' | 'red';
    conversion: string;
  };
}

export const campaigns: Campaign[] = [
  {
    name: 'Lancement Phase 2 - Skyline',
    platform: 'Google Search',
    duration: 'Depuis 12 jours',
    status: 'active',
    statusColor: 'bg-green-500',
    metrics: {
      expenses: '2 450€',
      leads: 48,
      cpl: '51€',
      cplColor: 'green',
      conversion: '4.8%',
    },
  },
  {
    name: 'Marina Heights - Social Retargeting',
    platform: 'Facebook + Instagram',
    duration: 'Depuis 8 jours',
    status: 'active',
    statusColor: 'bg-blue-500',
    metrics: {
      expenses: '1 820€',
      leads: 28,
      cpl: '65€',
      cplColor: 'yellow',
      conversion: '3.2%',
    },
  },
  {
    name: 'Portails Immo - SeLoger Premium',
    platform: 'Display',
    duration: 'Depuis 15 jours',
    status: 'active',
    statusColor: 'bg-orange-500',
    metrics: {
      expenses: '3 200€',
      leads: 35,
      cpl: '91€',
      cplColor: 'green',
      conversion: '5.1%',
    },
  },
  {
    name: 'Instagram Stories - Garden Res.',
    platform: 'Social',
    duration: 'Depuis 5 jours',
    status: 'paused',
    statusColor: 'bg-red-500',
    metrics: {
      expenses: '980€',
      leads: 12,
      cpl: '82€',
      cplColor: 'red',
      conversion: '2.1%',
    },
  },
];

// Funnel Chart Data
export const funnelData: Data[] = [
  {
    type: 'funnel',
    y: ['Impressions', 'Clics', 'Leads', 'Visites Confirmées'],
    x: [150000, 4000, 156, 28],
    textposition: 'inside',
    textinfo: 'value+percent',
    marker: {
      color: ['rgba(99, 102, 241, 0.8)', 'rgba(59, 130, 246, 0.8)', 'rgba(16, 185, 129, 0.8)', 'rgba(34, 197, 94, 0.8)'],
      line: { color: '#1e2139', width: 2 },
    },
  },
];

export const funnelLayout: Partial<Layout> = {
  margin: { t: 20, r: 20, b: 20, l: 20 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#ffffff', size: 12 },
  showlegend: false,
};

// Funnel Summary
export interface FunnelSummary {
  finalConversionRate: string;
  finalConversionLabel: string;
  qualityScore: number;
  qualityScoreLabel: string;
}

export const funnelSummary: FunnelSummary = {
  finalConversionRate: '17.9%',
  finalConversionLabel: 'Lead → Visite Confirmée',
  qualityScore: 4.2,
  qualityScoreLabel: 'Excellent (4.2/5)',
};

// Optimization Insight
export interface OptimizationInsight {
  icon: string;
  iconType: 'brand' | 'solid';
  badge: {
    text: string;
    color: string;
  };
  title: string;
  description: string;
  buttonText: string;
  buttonIcon: string;
  gradientFrom: string;
  gradientTo: string;
  borderHover: string;
}

export const optimizationInsights: OptimizationInsight[] = [
  {
    icon: 'google',
    iconType: 'brand',
    badge: {
      text: '+18% ROI',
      color: 'bg-green-500',
    },
    title: 'Augmenter Google Ads',
    description: 'Budget actuel: 2 450€/mois. CPL le plus bas (51€). Recommandation: +30% budget.',
    buttonText: 'Appliquer +30%',
    buttonIcon: 'arrow-trend-up',
    gradientFrom: 'from-blue-600',
    gradientTo: 'to-cyan-600',
    borderHover: 'hover:border-blue-500/50',
  },
  {
    icon: 'instagram',
    iconType: 'brand',
    badge: {
      text: 'Optimiser',
      color: 'bg-orange-500',
    },
    title: 'Revoir Instagram',
    description: 'CPL en hausse (82€). Conv. faible (2.1%). Tester de nouvelles audiences ou réduire budget.',
    buttonText: 'Analyser Audiences',
    buttonIcon: 'wrench',
    gradientFrom: 'from-orange-600',
    gradientTo: 'to-red-600',
    borderHover: 'hover:border-orange-500/50',
  },
  {
    icon: 'users',
    iconType: 'solid',
    badge: {
      text: 'Nouveau',
      color: 'bg-purple-500',
    },
    title: 'Lookalike Audiences',
    description: 'Créer audiences similaires basées sur les 28 derniers clients signés. Potentiel: +40 leads/mois.',
    buttonText: 'Créer Campagne',
    buttonIcon: 'rocket',
    gradientFrom: 'from-purple-600',
    gradientTo: 'to-pink-600',
    borderHover: 'hover:border-purple-500/50',
  },
];

// Filter Options
export const attributionFilterOptions = ['30 Derniers Jours', 'Ce Trimestre', 'Cette Année'];

