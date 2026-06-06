import { FaPercentage } from 'react-icons/fa';
import {
  FaCalendar,
  FaChartLine,
  FaClock,
  FaEuroSign,
  FaImage,
  FaPhone,
  FaRocket,
  FaTag,
  FaUserPlus,
} from 'react-icons/fa6';
import { formatEuros } from '@/utils/format-money';
import type { Benchmark, Recommendation } from '../components/recommendations';

export const RECOMMENDATIONS: Array<Recommendation> = [
  {
    id: 1,
    title: 'Appeler Sarah Johnson immédiatement',
    description:
      'A consulté les T3 8 fois • Dernière activité : il y a 2 heures',
    confidence: 96,
    urgency: 'URGENT',
    color: 'red',
    actions: [
      { icon: FaPhone, label: 'Appeler', primary: true },
      { icon: FaCalendar, label: 'Planifier', primary: false },
      { icon: FaUserPlus, label: 'Assigner', primary: false },
    ],
    assignees: ['Maria Santos', 'Alex Johnson', 'David Kim'],
    placeholder: 'Ajouter une note rapide...',
  },
  {
    id: 2,
    title: "Réduire le prix de l'unité 12A de 8%",
    description: 'Stagnant 95 jours • Unités similaires vendues à 445K€',
    confidence: 84,
    urgency: 'FAIBLE IMPACT',
    color: 'orange',
    actions: [
      { icon: FaTag, label: 'Ajuster prix', primary: true },
      { icon: FaChartLine, label: 'Analyser', primary: false },
      { icon: FaUserPlus, label: 'Assigner', primary: false },
    ],
    assignees: ['Pricing Team', 'Sales Manager'],
    placeholder: 'Note stratégie tarifaire...',
  },
  {
    id: 3,
    title: 'Lancer campagne T2 sur réseaux sociaux',
    description: 'Unités T2 tendance +40% • Segment à forte demande',
    confidence: 78,
    urgency: 'OPPORTUNITÉ',
    color: 'blue',
    actions: [
      { icon: FaRocket, label: 'Lancer campagne', primary: true },
      { icon: FaImage, label: 'Créer assets', primary: false },
      { icon: FaUserPlus, label: 'Assigner', primary: false },
    ],
    assignees: ['Marketing Team', 'Social Media Manager'],
    placeholder: 'Brief campagne...',
  },
];

export const BENCHMARKS: Array<Benchmark> = [
  {
    id: 1,
    icon: FaPercentage,
    label: 'Taux de Conversion',
    value: 68,
    marketValue: '45%',
    change: 23,
    isPositive: true,
    color: 'green',
    subtitle: '+23% au-dessus marché',
    width: '75%',
  },
  {
    id: 2,
    icon: FaEuroSign,
    label: 'Prix Moy./m²',
    value: formatEuros(1420),
    marketValue: formatEuros(1270),
    change: 12,
    isPositive: true,
    color: 'blue',
    subtitle: 'Tarification premium',
    width: '80%',
  },
  {
    id: 3,
    icon: FaClock,
    label: 'Vélocité Ventes',
    value: 2.0,
    marketValue: '2,1/mois',
    change: -5,
    isPositive: false,
    color: 'orange',
    subtitle: "Marge d'amélioration",
    width: '65%',
  },
];
