import type { QueryClient } from "@tanstack/react-query";
import type { Provider, RequestPage, ServiceRequest } from "../domain";
import { queryKeys } from "../query-keys";
import { patchProvider, patchRequest } from "./event-ledger";
import type { LiveEvent } from "./events";

export const applyEventToCache = (queryClient: QueryClient, event: LiveEvent) => {
  if (event.type === "provider.updated") {
    queryClient.setQueryData<Provider[]>(queryKeys.providers, (providers) =>
      providers?.map((provider) => patchProvider(provider, event)),
    );
    return;
  }
  queryClient.setQueriesData<RequestPage>({ queryKey: queryKeys.requestLists }, (page) =>
    page && { ...page, items: page.items.map((request) => patchRequest(request, event)) },
  );
  queryClient.setQueryData<ServiceRequest>(queryKeys.request(event.entityId), (request) =>
    request && patchRequest(request, event),
  );
};
