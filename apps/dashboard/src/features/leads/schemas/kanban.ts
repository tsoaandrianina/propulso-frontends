import type { LeadResponse } from './lead-response';

export type LeadSource = string;
export type LeadType = string;
export type LeadStatus = string;
export type LostReason =
  | 'Prix trop élevé'
  | 'Achat concurrent'
  | 'Refus Prêt'
  | 'Plus de nouvelles';

export type KanbanColumnType =
  | 'new-leads'
  | 'qualified'
  | 'visit-scheduled'
  | 'option'
  | 'reserved'
  | 'notary'
  | 'lost';

export type KanbanColumn = {
  id: KanbanColumnType;
  title: string;
  icon: string;
  count: number;
  potential?: string;
  signed?: string;
  value?: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  textColor: string;
  leads: LeadResponse[];
};

export type KanbanData = {
  columns: KanbanColumn[];
};

