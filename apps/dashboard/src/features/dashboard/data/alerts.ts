export const alerts: Array<{
  id: string;
  severity: 'critical' | 'warning' | 'success' | 'info';
  title: string;
  description: string;
  count?: number;
  buttonText: string;
  onAction?: () => void;
}> = [
  {
    id: 'alert-1',
    severity: 'critical',
    title: 'Stock à Risque',
    description: '8 unités invendues depuis 120+ jours',
    buttonText: 'Examiner',
    onAction: () => console.log('Review clicked'),
  },
  {
    id: 'alert-2',
    severity: 'warning',
    title: 'Ventes Lentes',
    description: '12 unités sous l\'objectif',
    buttonText: 'Optimiser',
    onAction: () => console.log('Optimize clicked'),
  },
  {
    id: 'alert-3',
    severity: 'success',
    title: 'Leads Chauds',
    description: '7 leads prêts à convertir',
    buttonText: 'Contacter',
    onAction: () => console.log('Contact clicked'),
  },
  {
    id: 'alert-4',
    severity: 'info',
    title: 'Prochaine Action',
    description: 'Suivre up Sarah Johnson',
    buttonText: 'Exécuter',
    onAction: () => console.log('Execute clicked'),
  },
];
