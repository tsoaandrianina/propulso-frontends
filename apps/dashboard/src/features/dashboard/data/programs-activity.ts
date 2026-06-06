export interface Activity {
  id: string;
  type: 'contract' | 'lead' | 'reservation' | 'model' | 'campaign';
  title: string;
  description: string;
  additionalInfo?: string;
  timeAgo: string;
  actionLabel?: string;
  clientName?: string;
  clientAvatar?: string;
  themeColor: 'green' | 'red' | 'orange' | 'purple' | 'cyan';
}

export const ACTIVITIES: Activity[] = [
  {
    id: 'activity-1',
    type: 'contract',
    title: 'Contrat signé',
    description: 'Unité 15A - Skyline Towers • 485K€',
    additionalInfo: 'Client: Michael Chen',
    timeAgo: 'il y a 2h',
    clientAvatar:
      'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
    themeColor: 'green',
  },
  {
    id: 'activity-2',
    type: 'lead',
    title: 'Lead chaud enregistré',
    description: 'Sarah Johnson • Garden Residences T3',
    additionalInfo: 'Source : Site Web',
    timeAgo: 'il y a 4h',
    actionLabel: 'Suivre',
    themeColor: 'red',
  },
  {
    id: 'activity-3',
    type: 'reservation',
    title: 'Réservation effectuée',
    description: 'Unité 8B - Garden Residences • 320K€',
    additionalInfo: 'Client : Emma Davis',
    timeAgo: 'il y a 6h',
    themeColor: 'orange',
  },
  {
    id: 'activity-4',
    type: 'model',
    title: 'Modèle 3D mis à jour',
    description: 'Skyline Towers - Vue orbitale terminée',
    additionalInfo: 'Propulso',
    timeAgo: 'il y a 8h',
    actionLabel: 'Voir Modèle',
    themeColor: 'purple',
  },
  {
    id: 'activity-5',
    type: 'campaign',
    title: 'Campagne IA envoyée',
    description: 'Promotion unités T2 • 156 leads contactés',
    additionalInfo: 'Taux ouverture : 68% • Taux clic : 24%',
    timeAgo: 'il y a 12h',
    themeColor: 'cyan',
  },
];
