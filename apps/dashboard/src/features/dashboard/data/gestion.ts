import type { Data, Layout } from 'plotly.js';

const _addMonths = (date: Date, months: number): Date => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};
const _fmtFr = (date: Date): string =>
  date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const _now = new Date();

// Operational KPIs
export interface OperationalKPI {
  icon: string;
  gradientFrom: string;
  gradientTo: string;
  status: {
    label: string;
    statusIcon?: string;
    subtitle: string;
  };
  value: string;
  title: string;
  footer: {
    text: string;
    buttonText: string;
  };
  color: string;
}

export const operationalKPIs: OperationalKPI[] = [
  {
    icon: 'clock',
    gradientFrom: 'from-orange-500',
    gradientTo: 'to-red-600',
    status: {
      label: 'Alerte',
      statusIcon: 'exclamation-triangle',
      subtitle: 'vs planning',
    },
    value: '+12 jours',
    title: 'Retard Chantier Moyen',
    footer: {
      text: '3 projets impactés • Skyline critique',
      buttonText: 'Analyser',
    },
    color: 'orange',
  },
  {
    icon: 'coins',
    gradientFrom: 'from-green-500',
    gradientTo: 'to-emerald-600',
    status: {
      label: 'Bon',
      statusIcon: 'check',
      subtitle: 'maîtrise',
    },
    value: '98%',
    title: 'Adhésion Budget',
    footer: {
      text: '12,4M€ engagés / 12,6M€ total',
      buttonText: 'Détails',
    },
    color: 'green',
  },
  {
    icon: 'file-circle-exclamation',
    gradientFrom: 'from-red-500',
    gradientTo: 'to-red-700',
    status: {
      label: 'Urgent',
      statusIcon: 'arrow-up',
      subtitle: 'à traiter',
    },
    value: '5 dossiers',
    title: 'Blocages Admin > 60j',
    footer: {
      text: 'Notaire • Urbanisme • Assurances',
      buttonText: 'Débloquer',
    },
    color: 'red',
  },
  {
    icon: 'warehouse',
    gradientFrom: 'from-yellow-500',
    gradientTo: 'to-orange-600',
    status: {
      label: 'Lent',
      statusIcon: 'hourglass-half',
      subtitle: 'rotation',
    },
    value: '15 unités',
    title: 'Stock Vieillissant > 1 an',
    footer: {
      text: '6,2M€ immobilisés • Action requise',
      buttonText: 'Stratégie',
    },
    color: 'orange',
  },
];

// Gantt Chart Data
export const ganttData: Data[] = [
  {
    x: [15, 45, 30, 60],
    y: ['Marina Heights', 'Garden Residences', 'Skyline Phase 2', 'Skyline Phase 1'],
    name: 'Complété',
    type: 'bar',
    orientation: 'h',
    marker: { color: '#10b981' },
    text: ['58%', '85%', '72%', '95%'],
    textposition: 'inside',
    hoverinfo: 'y+text',
  },
  {
    x: [45, 15, 28, 5],
    y: ['Marina Heights', 'Garden Residences', 'Skyline Phase 2', 'Skyline Phase 1'],
    name: 'Restant',
    type: 'bar',
    orientation: 'h',
    marker: { color: '#1e2139' },
    hoverinfo: 'skip',
  },
];

export const ganttLayout: Partial<Layout> = {
  autosize: true,
  barmode: 'stack',
  margin: { t: 20, r: 80, b: 40, l: 140 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#8b92b0', size: 11 },
  xaxis: {
    gridcolor: '#1e2139',
    title: { text: 'Jours' },
    range: [0, 100],
  },
  yaxis: {
    gridcolor: '#1e2139',
  },
  showlegend: true,
  legend: {
    x: 0.85,
    y: 1,
    bgcolor: '#141829',
    bordercolor: '#1e2139',
    borderwidth: 1,
  },
  annotations: [
    {
      x: 60,
      y: 'Skyline Phase 1',
      text: '⚠ Livraison proche',
      showarrow: true,
      arrowhead: 2,
      arrowcolor: '#f59e0b',
      font: { color: '#f59e0b', size: 10 },
      ax: 30,
      ay: -30,
    },
    {
      x: 72,
      y: 'Skyline Phase 2',
      text: '🔴 Retard critique',
      showarrow: true,
      arrowhead: 2,
      arrowcolor: '#ef4444',
      font: { color: '#ef4444', size: 10 },
      ax: 30,
      ay: 30,
    },
  ],
};

// Gauge Chart Data
export const gaugeData: Data[] = [
  {
    type: 'indicator',
    mode: 'gauge+number+delta',
    value: 12.4,
    title: { text: 'Budget Travaux (M€)', font: { size: 16, color: '#ffffff' } },
    delta: { reference: 12.6 },
    gauge: {
      axis: { range: [null, 12.6], tickwidth: 1, tickcolor: '#8b92b0' },
      bar: { color: '#10b981' },
      bgcolor: '#1e2139',
      borderwidth: 2,
      bordercolor: '#1e2139',
      steps: [
        { range: [0, 10], color: '#1e2139' },
        { range: [10, 12], color: '#1e2139' },
        { range: [12, 12.6], color: '#1e2139' },
      ],
      threshold: {
        line: { color: '#ef4444', width: 4 },
        thickness: 0.75,
        value: 12.6,
      },
    },
  },
];

export const gaugeLayout: Partial<Layout> = {
  autosize: true,
  margin: { t: 40, r: 40, b: 40, l: 40 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#8b92b0', size: 12 },
};

// Notary Funnel Data
export const notaryData: Data[] = [
  {
    type: 'funnel',
    y: ['Brouillons', 'Envoyés Étude', 'Signés'],
    x: [42, 28, 18],
    textposition: 'inside',
    textinfo: 'value+percent',
    marker: {
      color: ['#8b5cf6', '#6366f1', '#10b981'],
      line: { color: '#8b92b0', width: 2 },
    },
  },
];

export const notaryLayout: Partial<Layout> = {
  autosize: true,
  margin: { t: 20, r: 20, b: 40, l: 80 },
  plot_bgcolor: '#141829',
  paper_bgcolor: '#141829',
  font: { color: '#ffffff', size: 12 },
  showlegend: false,
  // 'funnelmode' is not a valid property of Layout and should be removed to fix the lint error
};
// Delivery Risk Projects
export interface DeliveryRiskProject {
  name: string;
  status: 'high' | 'medium' | 'low';
  statusLabel: string;
  delay: string;
  deliveryDate: string;
  units: string;
  progress: number;
  target: number;
  buttonText: string;
}

export const deliveryRiskProjects: DeliveryRiskProject[] = [
  {
    name: 'Skyline Towers - Phase 2',
    status: 'high',
    statusLabel: 'Risque Livraison Élevé',
    delay: '18 jours',
    deliveryDate: _fmtFr(_addMonths(_now, 6)),
    units: '42 lots',
    progress: 72,
    target: 90,
    buttonText: "Plan d'Action Urgent",
  },
  {
    name: 'Garden Residences',
    status: 'medium',
    statusLabel: 'Surveillance Requise',
    delay: '6 jours',
    deliveryDate: _fmtFr(_addMonths(_now, 3)),
    units: '28 lots',
    progress: 85,
    target: 92,
    buttonText: 'Renforcer Suivi',
  },
  {
    name: 'Marina Heights',
    status: 'low',
    statusLabel: 'Dans les Temps',
    delay: '+3 jours',
    deliveryDate: _fmtFr(_addMonths(_now, 18)),
    units: '67 lots',
    progress: 58,
    target: 55,
    buttonText: 'Rapport Qualité',
  },
];

// Operational Recommendations
export interface OperationalRecommendation {
  id: number;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actions: {
    primary: string;
    secondary: string;
  };
}

export const operationalRecommendations: OperationalRecommendation[] = [
  {
    id: 1,
    priority: 'high',
    title: 'Accélérer Skyline Phase 2',
    description: 'Risque pénalités : 180K€ si retard > 30j',
    actions: {
      primary: 'Renforcer Équipes',
      secondary: 'Réunion Urgente',
    },
  },
  {
    id: 2,
    priority: 'medium',
    title: 'Débloquer Dossiers Notaire',
    description: '5 actes en attente depuis 60+ jours',
    actions: {
      primary: 'Relancer Étude',
      secondary: 'Voir Dossiers',
    },
  },
  {
    id: 3,
    priority: 'low',
    title: 'Optimiser Stock Vieillissant',
    description: '15 unités > 1 an • Stratégie commerciale requise',
    actions: {
      primary: 'Ajuster Prix',
      secondary: 'Campagne Promo',
    },
  },
];

// Construction Resources
export interface ConstructionResource {
  name: string;
  icon: string;
  percentage: number;
  status: 'good' | 'warning' | 'optimal';
  statusLabel: string;
  details: string;
  color: string;
}

export const constructionResources: ConstructionResource[] = [
  {
    name: 'Équipes Internes',
    icon: 'users',
    percentage: 92,
    status: 'good',
    statusLabel: 'Bonne utilisation',
    details: '46 sur 50 disponibles',
    color: 'blue',
  },
  {
    name: 'Sous-Traitants',
    icon: 'truck',
    percentage: 78,
    status: 'warning',
    statusLabel: 'Marge disponible',
    details: '12 entreprises actives',
    color: 'orange',
  },
  {
    name: 'Matériel & Engins',
    icon: 'wrench',
    percentage: 85,
    status: 'optimal',
    statusLabel: 'Optimal',
    details: '28 engins déployés',
    color: 'purple',
  },
];

export interface ResourceAlert {
  message: string;
  buttonText: string;
}

export const resourceAlert: ResourceAlert = {
  message: 'Pénurie électriciens T1 • Planifier recrutement',
  buttonText: 'Anticiper Besoins',
};

// Administrative Files
export type AdminFileStatus = 'validated' | 'blocked' | 'in-progress' | 'not-started';

export interface AdminFile {
  name: string;
  status: string;
  files: {
    name: string;
    status: AdminFileStatus;
    statusText: string;
  }[];
  buttonText: string;
}

export const administrativeFiles: AdminFile[] = [
  {
    name: 'Skyline Towers',
    status: 'Bloqué',
    files: [
      { name: 'Permis Construire', status: 'validated', statusText: 'Validé' },
      { name: 'Conformité Urbanisme', status: 'blocked', statusText: 'Bloqué 45j' },
      { name: 'Assurance Dommages', status: 'in-progress', statusText: 'En Cours' },
      { name: 'Certificat Conformité', status: 'not-started', statusText: 'Non Démarré' },
    ],
    buttonText: 'Débloquer Urgent',
  },
  {
    name: 'Garden Residences',
    status: 'En Cours',
    files: [
      { name: 'Permis Construire', status: 'validated', statusText: 'Validé' },
      { name: 'Conformité Urbanisme', status: 'validated', statusText: 'Validé' },
      { name: 'Assurance Dommages', status: 'in-progress', statusText: 'En Cours 12j' },
      { name: 'Certificat Conformité', status: 'not-started', statusText: 'Non Démarré' },
    ],
    buttonText: 'Suivre Progression',
  },
  {
    name: 'Marina Heights',
    status: 'Conforme',
    files: [
      { name: 'Permis Construire', status: 'validated', statusText: 'Validé' },
      { name: 'Conformité Urbanisme', status: 'validated', statusText: 'Validé' },
      { name: 'Assurance Dommages', status: 'validated', statusText: 'Validé' },
      { name: 'Certificat Conformité', status: 'in-progress', statusText: 'En Cours' },
    ],
    buttonText: 'Télécharger Dossier',
  },
];

// Filter Options
export const ganttFilterOptions = ['Tous Projets', 'En Construction', 'En Retard', 'Livraison T1'];

export const adminFileFilterOptions = ['Tous Statuts', 'En Cours', 'Bloqués', 'Validés'];

