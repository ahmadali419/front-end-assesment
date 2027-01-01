import type { RequestQuery } from "./request-query";

export const queryKeys = {
  session: ["session"] as const,
  providers: ["providers"] as const,
  requestSummary: ["requests", "summary"] as const,
  requestLists: ["requests", "list"] as const,
  requestList: (query: RequestQuery) => ["requests", "list", query] as const,
  request: (id: string) => ["requests", "detail", id] as const,
};
