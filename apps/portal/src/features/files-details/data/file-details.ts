export type FileStep = {
  label: string;
};

export type FileItemStatus = 'valid' | 'review' | 'missing' | 'available' | 'complete' | 'todo' | 'locked';

export type FileItem = {
  label: string;
  status: FileItemStatus;
};

export type FileSection = {
  title: string;
  summaryLabel?: string;
  summaryClassName?: string;
  items: FileItem[];
};

export const MOCK_FILE_PROGRESS = 58;

export const FILE_SECTIONS: FileSection[] = [
  {
    title: 'Identité & Domicile',
    summaryLabel: '1 manquant',
    summaryClassName: 'bg-amber-600/15 text-amber-300 border-amber-600/25',
    items: [
      { label: "Pièce d'identité", status: 'valid' },
      { label: 'Justificatif de domicile', status: 'review' },
      { label: 'Livret de famille', status: 'missing' },
    ],
  },
  {
    title: 'Contrat de réservation',
    summaryLabel: 'Complet',
    summaryClassName: 'bg-emerald-600/15 text-emerald-300 border-emerald-600/25',
    items: [
      { label: 'Contrat VEFA (admin)', status: 'available' },
      { label: 'Contrat signé retourné', status: 'valid' },
    ],
  },
  {
    title: 'Dossier financier',
    summaryLabel: '3 manquants',
    summaryClassName: 'bg-amber-600/15 text-amber-300 border-amber-600/25',
    items: [
      { label: 'Bulletins de salaire (x3)', status: 'valid' },
      { label: "Avis d'imposition (x2)", status: 'review' },
      { label: 'Relevés bancaires (x3)', status: 'missing' },
      { label: "Justificatif d'apport", status: 'missing' },
    ],
  },
  {
    title: 'Notaire & Acte de vente',
    summaryLabel: 'Verrouillé',
    summaryClassName: 'bg-slate-600/15 text-slate-300 border-slate-600/25',
    items: [
      { label: 'Offre de prêt bancaire', status: 'locked' },
      { label: 'Acte de vente signé', status: 'locked' },
      { label: "Demande d'acte notaire", status: 'locked' },
    ],
  },
];

