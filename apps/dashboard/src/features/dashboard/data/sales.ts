import type { Data, Layout } from 'plotly.js';

// Live Activity KPIs
export interface LiveActivityKPI {
  icon: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  hoverBorderColor: string;
  value: string;
  title: string;
  status?: {
    label: string;
    icon?: string;
    subtitle: string;
  };
  footer: {
    text: string;
    icon?: string;
  };
  progress?: {
    percentage: number;
    total: number;
    strokeDasharray: string;
    strokeDashoffset: number;
  };
  color: string;
}

export const liveActivityKPIs: LiveActivityKPI[] = [
  {
    icon: 'phone',
    gradientFrom: 'from-blue-600/20',
    gradientTo: 'to-blue-800/20',
    borderColor: 'border-blue-500/50',
    hoverBorderColor: 'hover:border-blue-400',
    value: '142',
    title: 'Appels Effectués',
    progress: {
      percentage: 75,
      total: 190,
      strokeDasharray: '175.93',
      strokeDashoffset: 44,
    },
    footer: {
      text: "75% de l'objectif quotidien (190)",
      icon: 'arrow-up',
    },
    color: 'blue',
  },
  {
    icon: 'hard-hat',
    gradientFrom: 'from-purple-600/20',
    gradientTo: 'to-purple-800/20',
    borderColor: 'border-purple-500/50',
    hoverBorderColor: 'hover:border-purple-400',
    value: '18',
    title: 'Visites Chantier',
    status: {
      label: 'Planifiées',
      icon: 'calendar-check',
      subtitle: "aujourd'hui",
    },
    footer: {
      text: '12 confirmées • 6 en attente',
      icon: 'location-dot',
    },
    color: 'purple',
  },
  {
    icon: 'file-invoice',
    gradientFrom: 'from-cyan-600/20',
    gradientTo: 'to-cyan-800/20',
    borderColor: 'border-cyan-500/50',
    hoverBorderColor: 'hover:border-cyan-400',
    value: '5',
    title: 'Offres Envoyées',
    status: {
      label: 'En Attente',
      icon: 'hourglass-half',
      subtitle: 'réponse',
    },
    footer: {
      text: '2,4M€ en négociation',
      icon: 'clock',
    },
    color: 'cyan',
  },
  {
    icon: 'chart-line',
    gradientFrom: 'from-green-600/20',
    gradientTo: 'to-green-800/20',
    borderColor: 'border-green-500/50',
    hoverBorderColor: 'hover:border-green-400',
    value: '4.2%',
    title: 'Taux de Conversion',
    status: {
      label: '+0.8%',
      icon: 'arrow-trend-up',
      subtitle: 'vs hier',
    },
    footer: {
      text: 'Au-dessus de la moyenne (3.8%)',
      icon: 'trophy',
    },
    color: 'green',
  },
];

// Top Performer
export interface TopPerformer {
  rank: number;
  name: string;
  role: string;
  project: string;
  amount: string;
  percentage: number;
  units: number;
  badge?: string;
  avatar: string;
  color: string;
  borderColor: string;
  gradientFrom: string;
  gradientTo: string;
}

export const topPerformers: TopPerformer[] = [
  {
    rank: 1,
    name: 'Sarah Martinez',
    role: 'Agent Senior',
    project: 'Skyline Towers',
    amount: '1,020K€',
    percentage: 120,
    units: 4,
    badge: 'SURPERFORMEUSE',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    color: 'yellow',
    borderColor: 'border-yellow-500/50',
    gradientFrom: 'from-yellow-500/20',
    gradientTo: 'to-orange-500/20',
  },
  {
    rank: 2,
    name: 'Michael Chen',
    role: 'Agent Senior',
    project: 'Garden Residences',
    amount: '890K€',
    percentage: 105,
    units: 3,
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
    color: 'gray',
    borderColor: 'border-gray-400/50',
    gradientFrom: 'from-gray-400/20',
    gradientTo: 'to-gray-500/20',
  },
  {
    rank: 3,
    name: 'Emma Thompson',
    role: 'Agent',
    project: 'Marina Heights',
    amount: '780K€',
    percentage: 92,
    units: 3,
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-6.jpg',
    color: 'orange',
    borderColor: 'border-orange-500/50',
    gradientFrom: 'from-orange-600/20',
    gradientTo: 'to-orange-700/20',
  },
  {
    rank: 4,
    name: 'David Wilson',
    role: 'Agent',
    project: '',
    amount: '650K€',
    percentage: 76,
    units: 2,
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg',
    color: 'blue',
    borderColor: 'border-blue-500/30',
    gradientFrom: '',
    gradientTo: '',
  },
  {
    rank: 5,
    name: 'Lisa Anderson',
    role: 'Agent Junior',
    project: '',
    amount: '580K€',
    percentage: 68,
    units: 2,
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-7.jpg',
    color: 'purple',
    borderColor: 'border-purple-500/30',
    gradientFrom: '',
    gradientTo: '',
  },
];

// Activity Mix Chart Data
export const activityMixData: Data[] = [
  {
    x: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    y: [45, 52, 48, 55, 58, 32, 18],
    name: 'Appels',
    type: 'bar',
    marker: { color: '#3b82f6' },
  },
  {
    x: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    y: [28, 32, 30, 35, 38, 22, 12],
    name: 'Emails',
    type: 'bar',
    marker: { color: '#8b5cf6' },
  },
  {
    x: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    y: [12, 15, 18, 16, 14, 8, 5],
    name: 'Visites Physiques',
    type: 'bar',
    marker: { color: '#06b6d4' },
  },
];

export const activityMixLayout: Partial<Layout> = {
  barmode: 'stack',
  margin: { t: 20, r: 20, b: 60, l: 60 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#8b92b0', size: 11 },
  xaxis: {
    gridcolor: '#1e2139',
    title: { text: 'Jour de la Semaine' },
  },
  yaxis: {
    gridcolor: '#1e2139',
    title: { text: "Nombre d'Actions" },
  },
  showlegend: true,
  legend: {
    x: 0,
    y: 1.1,
    orientation: 'h',
    bgcolor: '#141829',
    bordercolor: '#1e2139',
    borderwidth: 1,
  },
};

// Watchlist Item
export interface WatchlistItem {
  name: string;
  typology: string;
  project: string;
  amount: string;
  probability: number;
  agent: string;
  avatar: string;
  buttonText: string;
  buttonIcon: string;
  color: 'green' | 'yellow' | 'orange';
}

export const watchlistItems: WatchlistItem[] = [
  {
    name: 'Pierre Dubois',
    typology: 'T3',
    project: 'Skyline Towers Ph.1',
    amount: '420K€',
    probability: 95,
    agent: 'Sarah Martinez',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg',
    buttonText: 'Relancer',
    buttonIcon: 'phone',
    color: 'green',
  },
  {
    name: 'Sophie Laurent',
    typology: 'T4',
    project: 'Marina Heights',
    amount: '580K€',
    probability: 90,
    agent: 'Michael Chen',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-9.jpg',
    buttonText: 'RDV Notaire',
    buttonIcon: 'calendar',
    color: 'green',
  },
  {
    name: 'Marie Rousseau',
    typology: 'T2',
    project: 'Garden Residences',
    amount: '285K€',
    probability: 85,
    agent: 'Emma Thompson',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg',
    buttonText: 'Envoyer Offre',
    buttonIcon: 'file-signature',
    color: 'yellow',
  },
  {
    name: 'Thomas Bernard',
    typology: 'T3',
    project: 'Skyline Towers Ph.2',
    amount: '395K€',
    probability: 80,
    agent: 'David Wilson',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
    buttonText: 'Négocier',
    buttonIcon: 'comments',
    color: 'yellow',
  },
  {
    name: 'Claire Moreau',
    typology: 'T4',
    project: 'Marina Heights',
    amount: '620K€',
    probability: 75,
    agent: 'Lisa Anderson',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    buttonText: 'Visite Chantier',
    buttonIcon: 'hard-hat',
    color: 'orange',
  },
];

// Team Insight
export interface TeamInsight {
  icon: string;
  iconColor: string;
  badge: {
    text: string;
    color: string;
  };
  title: string;
  description: string;
  buttonText: string;
  gradientFrom: string;
  gradientTo: string;
}

export const teamInsights: TeamInsight[] = [
  {
    icon: 'medal',
    iconColor: 'text-yellow-400',
    badge: {
      text: '+15%',
      color: 'bg-green-500',
    },
    title: 'Sarah',
    description: 'Meilleure performance du mois',
    buttonText: 'Partager Méthode',
    gradientFrom: 'from-yellow-500',
    gradientTo: 'to-orange-500',
  },
  {
    icon: 'graduation-cap',
    iconColor: 'text-blue-400',
    badge: {
      text: 'Formation',
      color: 'bg-blue-500',
    },
    title: '3 Agents',
    description: 'Besoin coaching négociation',
    buttonText: 'Planifier Session',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-cyan-500',
  },
  {
    icon: 'rocket',
    iconColor: 'text-purple-400',
    badge: {
      text: 'Boost',
      color: 'bg-purple-500',
    },
    title: 'T3/T4',
    description: 'Typologies à pousser ce mois',
    buttonText: 'Campagne Ciblée',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-pink-500',
  },
];

// Filter Options
export const leaderboardFilterOptions = ['Ce Mois', 'Ce Trimestre', 'Cette Année'];

// Monthly Goal
export const monthlyGoal = 850; // in K€

