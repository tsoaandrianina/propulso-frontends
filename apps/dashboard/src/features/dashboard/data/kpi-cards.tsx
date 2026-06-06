import { FaHome, FaPercentage } from 'react-icons/fa';
import {
  FaBuilding,
  FaCalendarCheck,
  FaEuroSign,
  FaUsers,
} from 'react-icons/fa6';
import type { IconType } from 'react-icons';
import type { KPIData, TrendData } from '../components/kpis.js';

export type KpiId =
  | 'active-programs'
  | 'available-lots'
  | 'active-leads'
  | 'signed-revenue'
  | 'conversion-rate'
  | 'deliveries-q1';

interface KpiStaticConfig {
  icon: IconType;
  iconGradient: { from: string; to: string };
  label: string;
  buttonText: string;
  hoverBorderColor: string;
  buttonColor: string;
  buttonHoverColor: string;
  metadataColor: string;
  tooltip?: string;
}

export interface KpiDynamicData {
  id: KpiId;
  mainValue: string;
  trend?: TrendData;
  metadata: string;
}

export const KPI_CONFIG: Record<KpiId, KpiStaticConfig> = {
  'active-programs': {
    icon: FaBuilding,
    iconGradient: { from: 'from-blue-500', to: 'to-blue-600' },
    label: 'Programmes Actifs',
    buttonText: 'Voir Tout',
    hoverBorderColor: 'border-blue-500/30',
    buttonColor: 'bg-blue-600',
    buttonHoverColor: 'hover:bg-blue-700',
    metadataColor: 'text-blue-400',
    tooltip: 'Total de programmes immobiliers en développement',
  },
  'available-lots': {
    icon: FaHome,
    iconGradient: { from: 'from-emerald-500', to: 'to-emerald-600' },
    label: 'Lots Disponibles',
    buttonText: 'Gérer',
    hoverBorderColor: 'border-emerald-500/30',
    buttonColor: 'bg-emerald-600',
    buttonHoverColor: 'hover:bg-emerald-700',
    metadataColor: 'text-emerald-400',
    tooltip: 'Propriétés disponibles à la vente',
  },
  'active-leads': {
    icon: FaUsers,
    iconGradient: { from: 'from-purple-500', to: 'to-purple-600' },
    label: 'Leads Actifs',
    buttonText: 'Suivre',
    hoverBorderColor: 'border-purple-500/30',
    buttonColor: 'bg-purple-600',
    buttonHoverColor: 'hover:bg-purple-700',
    metadataColor: 'text-red-400',
    tooltip: 'Potential customers in your sales pipeline',
  },
  'signed-revenue': {
    icon: FaEuroSign,
    iconGradient: { from: 'from-green-500', to: 'to-green-600' },
    label: 'Revenus Signés',
    buttonText: 'Rapport',
    hoverBorderColor: 'hover:border-green-500/30',
    buttonColor: 'bg-green-600',
    buttonHoverColor: 'hover:bg-green-700',
    metadataColor: 'text-green-400',
    tooltip: 'Total des revenus des contrats signés',
  },
  'conversion-rate': {
    icon: FaPercentage,
    iconGradient: { from: 'from-cyan-500', to: 'to-cyan-600' },
    label: 'Taux de Conversion',
    buttonText: 'Analyser',
    hoverBorderColor: 'hover:border-cyan-500/30',
    buttonColor: 'bg-cyan-600',
    buttonHoverColor: 'hover:bg-cyan-700',
    metadataColor: 'text-cyan-400',
    tooltip: 'Percentage of leads that become customers vs industry average',
  },
  'deliveries-q1': {
    icon: FaCalendarCheck,
    iconGradient: { from: 'from-orange-500', to: 'to-orange-600' },
    label: 'Livraisons T1',
    buttonText: 'Planifier',
    hoverBorderColor: 'border-orange-500/30',
    buttonColor: 'bg-orange-600',
    buttonHoverColor: 'hover:bg-orange-700',
    metadataColor: 'text-orange-400',
    tooltip: 'Livraisons des projets à venir et leur calendrier',
  },
};

export const EMPTY_KPIS: KpiDynamicData[] = [
  { id: 'active-programs',  mainValue: '0', metadata: '—' },
  { id: 'available-lots',   mainValue: '0', metadata: '0 vendu • 0€ moy.' },
  { id: 'active-leads',     mainValue: '0', metadata: '0 hot • 0 warm • 0 cold' },
  { id: 'signed-revenue',   mainValue: '0€', metadata: '—' },
  { id: 'conversion-rate',  mainValue: '0%', metadata: '—' },
  { id: 'deliveries-q1',    mainValue: '0', metadata: 'Aucune livraison planifiée' },
];

export function buildKpis(dynamicData: KpiDynamicData[]): KPIData[] {
  return dynamicData.map(({ id, mainValue, trend, metadata }) => ({
    id,
    mainValue,
    trend,
    metadata,
    ...KPI_CONFIG[id],
  }));
}

