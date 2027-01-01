"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLive } from "@/components/providers/live-provider";
import { api, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { RequestQuery } from "@/lib/request-query";

export const useRequests = (query: RequestQuery) => {
  const { ledger } = useLive();
  return useQuery({
    queryKey: queryKeys.requestList(query),
    queryFn: async ({ signal }) => {
      const page = await api.requests(query, signal);
      return { ...page, items: page.items.map((item) => ledger.reconcileRequest(item)) };
    },
    placeholderData: keepPreviousData,
  });
};

export const useRequest = (id: string) => {
  const { ledger } = useLive();
  return useQuery({
    queryKey: queryKeys.request(id),
    queryFn: async ({ signal }) => ledger.reconcileRequest(await api.request(id, signal)),
  });
};

export const useRequestSummary = () => {
  return useQuery({
    queryKey: queryKeys.requestSummary,
    queryFn: ({ signal }) => api.requestSummary(signal),
  });
};

export const useProviders = () => {
  const { ledger } = useLive();
  return useQuery({
    queryKey: queryKeys.providers,
    queryFn: async ({ signal }) =>
      (await api.providers(signal)).map((provider) => ledger.reconcileProvider(provider)),
  });
};

export const useCancelRequest = (id: string) => {
  const queryClient = useQueryClient();
  const { ledger } = useLive();

  const refreshLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.requestLists }),
      queryClient.invalidateQueries({ queryKey: queryKeys.requestSummary }),
    ]);

  return useMutation({
    mutationFn: () => api.cancelRequest(id),
    onSuccess: (request) => {
      queryClient.setQueryData(queryKeys.request(id), ledger.reconcileRequest(request));
      void refreshLists();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.request(id) });
        void refreshLists();
      }
    },
  });
};
