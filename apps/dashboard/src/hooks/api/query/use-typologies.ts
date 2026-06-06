import { fetchTypologies } from '@/features/leads/services';
import type { TypologyResponse } from '@/features/leads/schemas';
import { useQuery } from '@tanstack/react-query';

export function useTypologiesQuery() {
  return useQuery<TypologyResponse[], Error>({
    queryKey: ['typologies'],
    queryFn: fetchTypologies,
  });
}
