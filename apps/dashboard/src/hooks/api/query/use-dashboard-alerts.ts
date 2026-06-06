import { fetchDashboardAlerts } from '@/features/dashboard/services';
import { useQuery } from '@tanstack/react-query';

export function useDashboardAlertsQuery() {
  return useQuery({
    queryKey: ['dashboard-alerts'],
    queryFn: fetchDashboardAlerts,
    staleTime: 5 * 60 * 1000,
  });
}
