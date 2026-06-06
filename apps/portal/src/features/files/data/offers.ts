export type OfferTag = {
  label: string;
  className: string;
};

export type OfferRow = {
  id: string;
  lot: string;
  residence: string;
  title: string;
  tags: OfferTag[];
  priceLabel: string;
  statusLabel: string;
  statusClassName: string;
  decreaseLabel: string;
};

export const OFFERS: OfferRow[] = [
  {
    id: '01',
    lot: 'Réf LOT-0042',
    residence: 'Les Terrasses du Lac',
    title: 'Appartement T3 — Bât. B, Ét. 3',
    tags: [
      { label: 'T3', className: 'bg-blue-600/15 text-blue-300 border-blue-600/25' },
      { label: '68 m²', className: 'bg-blue-600/15 text-blue-300 border-blue-600/25' },
      { label: 'Lyon 6ème', className: 'bg-blue-600/15 text-blue-300 border-blue-600/25' },
    ],
    priceLabel: '437 000 €',
    statusLabel: 'Options / Offre',
    statusClassName: 'bg-fuchsia-600/15 text-fuchsia-300 border-fuchsia-600/25',
    decreaseLabel: 'Dossier 55%',
  },
  {
    id: '02',
    lot: 'Réf LOT-0091',
    residence: 'Résidence Lumière',
    title: 'Appartement T2 — Bât. A, Ét. 5',
    tags: [
      { label: 'T2', className: 'bg-violet-600/15 text-violet-300 border-violet-600/25' },
      { label: '48 m²', className: 'bg-violet-600/15 text-violet-300 border-violet-600/25' },
      { label: 'Livré', className: 'bg-emerald-600/15 text-emerald-300 border-emerald-600/25' },
    ],
    priceLabel: '285 000 €',
    statusLabel: 'Réservé',
    statusClassName: 'bg-emerald-600/15 text-emerald-300 border-emerald-600/25',
    decreaseLabel: 'Dossier 100%',
  },
  {
    id: '03',
    lot: 'Réf LOT-0117',
    residence: 'Le Clos Vert',
    title: 'Villa T4 avec jardin',
    tags: [
      { label: 'T4', className: 'bg-blue-600/15 text-blue-300 border-blue-600/25' },
      { label: '112 m²', className: 'bg-blue-600/15 text-blue-300 border-blue-600/25' },
      { label: 'Livraison T2 2027', className: 'bg-amber-600/15 text-amber-300 border-amber-600/25' },
    ],
    priceLabel: '620 000 €',
    statusLabel: 'Notaire',
    statusClassName: 'bg-blue-600/15 text-blue-300 border-blue-600/25',
    decreaseLabel: 'Dossier 52%',
  },
];

