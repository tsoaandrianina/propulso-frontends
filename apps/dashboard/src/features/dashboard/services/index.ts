import api from '@/lib/axios';
import type { KpiDynamicData } from '../data/kpi-cards';

export interface DashboardAlertItem {
  id: number;
  label: string;
  subLabel: string;
}

export interface DashboardAlertResponse {
  type: 'STOCK_AT_RISK' | 'SLOW_SALES' | 'HOT_LEADS' | 'NEXT_ACTION';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  count: number;
  items: DashboardAlertItem[];
}

export async function fetchDashboardAlerts(): Promise<DashboardAlertResponse[]> {
  const { data } = await api.get<DashboardAlertResponse[]>('/dashboard/alerts');
  return data;
}

export async function fetchDashboardKpis(): Promise<KpiDynamicData[]> {
  const { data } = await api.get<KpiDynamicData[]>('/dashboard/kpis');
  return data;
}
