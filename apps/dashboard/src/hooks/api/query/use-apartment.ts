import { fetchApartmentById } from '@/features/apartments/services';
import type { Apartment } from '@/features/apartments/schemas';
import { useQuery } from '@tanstack/react-query';
import { useParams } from '@tanstack/react-router';

interface UseApartmentOptions {
  enabled?: boolean;
}

export function useApartmentQuery({  enabled = true }: UseApartmentOptions) {
  const id = useParams({
    from: "/_authenticated/units/$id",
    select: (params) => params.id,
  })
  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    Apartment,
    Error
  >({
    queryKey: ['apartment', id],
    queryFn: () => fetchApartmentById(id),
    enabled: enabled && !!id,
  });

  return {
    apartment: data,
    isLoading,
    isFetching,
    isError,
    refetch,
  };
}

