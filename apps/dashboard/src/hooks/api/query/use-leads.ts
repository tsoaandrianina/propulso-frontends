import {
  fetchLeadColumnTotals,
  fetchLeadById,
  fetchLeads,
  moveLead,
  type LeadsResponse,
} from '@/features/leads/services';
import type { LeadColumnTotalsResponse, LeadResponse } from '@/features/leads/schemas';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { InfiniteData } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

interface UseLeadsOptions {
  pageSize?: number;
  pipelineStage?: string | null;
  filters?: {
    source?: string | null;
    urgentOnly?: boolean;
    myLeadsOnly?: boolean;
  };
}

const filterLeadsBySearch = (
  data: LeadsResponse | undefined,
  search: string | undefined,
) => {
  if (!data) return [];
  if (!search || search.trim() === '') return data.data;

  const normalized = search.trim().toLowerCase();
  return data.data.filter((lead) => {
    const values = [
      lead.id != null ? String(lead.id) : null,
      lead.pipelineStage,
      lead.status,
      lead.buyerType,
      lead.typologies?.join(' '),
    ]
      .filter(Boolean)
      .map((value) => value?.toString().toLowerCase());

    return values.some((value) => value?.includes(normalized));
  });
};

export function useLeadsQuery({
  pageSize = 10,
  pipelineStage = null,
  filters,
}: UseLeadsOptions = {}) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState<string | undefined>(undefined);

  const filterKey = [
    filters?.source ?? null,
    filters?.urgentOnly ?? false,
    filters?.myLeadsOnly ?? false,
  ];
  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    LeadsResponse,
    Error
  >({
    queryKey: ['leads', page, pageSize, pipelineStage, ...filterKey],
    queryFn: () => fetchLeads(page, pageSize, pipelineStage, filters),
    placeholderData: (previousData) => previousData,
  });

  const filteredLeads = useMemo(
    () => filterLeadsBySearch(data, search),
    [data, search],
  );

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / pageSize) : 0),
    [data, pageSize],
  );

  return {
    leads: filteredLeads,
    total: data?.total ?? 0,
    page,
    totalPages,
    search,
    setPage,
    isLoading,
    isFetching,
    isError,
    refetch,
    canGoNext: page < totalPages - 1,
    canGoPrev: page > 0,
    next: () => setPage((p) => (p < totalPages - 1 ? p + 1 : p)),
    prev: () => setPage((p) => (p > 0 ? p - 1 : p)),
    first: () => setPage(0),
    last: () => setPage(totalPages - 1),
    setSearch,
  };
}

export function useInfiniteLeadsQuery({
  pageSize = 10,
  pipelineStage = null,
  filters,
}: UseLeadsOptions = {}) {
  const [search, setSearch] = useState<string | undefined>(undefined);
  const filterKey = [
    filters?.source ?? null,
    filters?.urgentOnly ?? false,
    filters?.myLeadsOnly ?? false,
  ];

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['leads-infinite', pageSize, pipelineStage, ...filterKey],
    queryFn: ({ pageParam = 0 }) =>
      fetchLeads(pageParam, pageSize, pipelineStage, filters),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const maxPages = Math.ceil(lastPage.total / pageSize);
      const nextPage = allPages.length;
      return nextPage < maxPages ? nextPage : undefined;
    },
    placeholderData: (previousData) => previousData,
  });

  const leads = useMemo(() => {
    const flattened = data?.pages.flatMap((page) => page.data) ?? [];
    if (!search || search.trim() === '') return flattened;
    const normalized = search.trim().toLowerCase();
    return flattened.filter((lead) => {
      const values = [
        lead.id != null ? String(lead.id) : null,
        lead.pipelineStage,
        lead.status,
        lead.buyerType,
        lead.typologies?.join(' '),
      ]
        .filter(Boolean)
        .map((value) => value?.toString().toLowerCase());

      return values.some((value) => value?.includes(normalized));
    });
  }, [data, search]);

  const total = useMemo(() => {
    return data?.pages[0]?.total ?? 0;
  }, [data]);

  return {
    leads,
    total,
    search,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    setSearch,
  };
}

export function useLeadColumnTotalsQuery() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    LeadColumnTotalsResponse[],
    Error
  >({
    queryKey: ['leads-column-totals'],
    queryFn: () => fetchLeadColumnTotals(),
    staleTime: 60_000,
  });

  return {
    totals: data ?? [],
    isLoading,
    isFetching,
    isError,
    refetch,
  };
}

export function useLeadQuery(leadId?: number | null) {
  return useQuery<LeadResponse, Error>({
    queryKey: ['lead', leadId],
    queryFn: () => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return fetchLeadById(leadId);
    },
    enabled: !!leadId,
    staleTime: 30_000,
  });
}

interface MoveLeadPayload {
  leadId: string;
  fromStage: string;
  toStage: string;
  destinationIndex: number;
  pageSize: number;
  filters?: {
    source?: string | null;
    urgentOnly?: boolean;
    myLeadsOnly?: boolean;
  };
  lossReason?: string;
  lossComment?: string;
}

const buildInfiniteData = (
  previous: InfiniteData<LeadsResponse> | undefined,
  items: LeadResponse[],
  total: number,
  pageSize: number,
): InfiniteData<LeadsResponse> | undefined => {
  if (!previous) return previous;
  const pages = [];
  for (let i = 0; i < Math.max(items.length, 1); i += pageSize) {
    const chunk = items.slice(i, i + pageSize);
    const base = previous.pages[0];
    pages.push({
      ...base,
      data: chunk,
      total,
      page: pages.length,
      size: pageSize,
    });
  }
  return {
    pages: pages.length ? pages : [{ ...previous.pages[0], data: [], total, page: 0, size: pageSize }],
    pageParams: pages.map((_, idx) => idx),
  };
};

export function useMoveLeadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ leadId, toStage, destinationIndex, lossReason, lossComment }: MoveLeadPayload) => {
      await moveLead(leadId, { pipelineStage: toStage, position: destinationIndex, lossReason, lossComment });
    },
    onMutate: async (payload) => {
      const { leadId, fromStage, toStage, destinationIndex, pageSize, filters } = payload;
      const filterKey = [
        filters?.source ?? null,
        filters?.urgentOnly ?? false,
        filters?.myLeadsOnly ?? false,
      ];
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ['leads-infinite', pageSize, fromStage, ...filterKey] }),
        queryClient.cancelQueries({ queryKey: ['leads-infinite', pageSize, toStage, ...filterKey] }),
      ]);

      const sourceKey = ['leads-infinite', pageSize, fromStage, ...filterKey];
      const targetKey = ['leads-infinite', pageSize, toStage, ...filterKey];

      const previousSource = queryClient.getQueryData<InfiniteData<LeadsResponse>>(sourceKey);
      const previousTarget = queryClient.getQueryData<InfiniteData<LeadsResponse>>(targetKey);

      if (previousSource) {
        const sourceItems = previousSource.pages.flatMap((page) => page.data);
        const movedLeadIndex = sourceItems.findIndex((lead) => String(lead.id) === leadId);
        if (movedLeadIndex !== -1) {
          const [movedLead] = sourceItems.splice(movedLeadIndex, 1);
          const sourceTotal = previousSource.pages[0]?.total ?? sourceItems.length;
          const updatedSource = buildInfiniteData(
            previousSource,
            sourceItems,
            Math.max(0, sourceTotal - (fromStage === toStage ? 0 : 1)),
            pageSize,
          );
          if (updatedSource) {
            queryClient.setQueryData(sourceKey, updatedSource);
          }

          const targetItems =
            fromStage === toStage
              ? sourceItems
              : previousTarget?.pages.flatMap((page) => page.data) ?? [];

          let updatedLead =
            fromStage === toStage ? movedLead : { ...movedLead, pipelineStage: toStage };
          const isMovingToLost = toStage === 'Perdu / Abandon';
          const isMovingFromLost = fromStage === 'Perdu / Abandon';
          if (isMovingToLost) {
            updatedLead = {
              ...updatedLead,
              lossReason: payload.lossReason ?? updatedLead.lossReason ?? null,
              lossComment: payload.lossComment ?? updatedLead.lossComment ?? null,
            };
          } else if (isMovingFromLost) {
            updatedLead = { ...updatedLead, lossReason: null, lossComment: null };
          }

          const insertIndex = Math.max(0, Math.min(destinationIndex, targetItems.length));
          targetItems.splice(insertIndex, 0, updatedLead);

          const targetTotal = fromStage === toStage
            ? sourceTotal
            : (previousTarget?.pages[0]?.total ?? targetItems.length) + 1;

          const updatedTarget = buildInfiniteData(
            previousTarget ?? previousSource,
            targetItems,
            targetTotal,
            pageSize,
          );
          if (updatedTarget) {
            queryClient.setQueryData(targetKey, updatedTarget);
          }
        }
      }

      return { previousSource, previousTarget, sourceKey, targetKey };
    },
    onError: (_error, _payload, context) => {
      if (!context) return;
      if (context.previousSource) {
        queryClient.setQueryData(context.sourceKey, context.previousSource);
      }
      if (context.previousTarget) {
        queryClient.setQueryData(context.targetKey, context.previousTarget);
      }
    },
    onSettled: (_data, _error, payload) => {
      queryClient.invalidateQueries({ queryKey: ['leads-column-totals'] });
      if (payload) {
        const filterKey = [
          payload.filters?.source ?? null,
          payload.filters?.urgentOnly ?? false,
          payload.filters?.myLeadsOnly ?? false,
        ];
        queryClient.invalidateQueries({ queryKey: ['leads-infinite', payload.pageSize, payload.fromStage, ...filterKey] });
        queryClient.invalidateQueries({ queryKey: ['leads-infinite', payload.pageSize, payload.toStage, ...filterKey] });
      }
    },
  });
}