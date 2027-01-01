import { REQUEST_STATUSES, type RequestStatus } from "./domain";

export const SORT_FIELDS = ["id", "customer", "provider", "status", "createdAt", "updatedAt"] as const;
export type SortField = (typeof SORT_FIELDS)[number];
export const PAGE_SIZES = [10, 20, 50] as const;
const MAX_SEARCH_LENGTH = 100;

export interface RequestQuery {
  search: string;
  status: RequestStatus | "all";
  sort: SortField;
  order: "asc" | "desc";
  page: number;
  pageSize: number;
}

export const DEFAULT_REQUEST_QUERY: RequestQuery = {
  search: "",
  status: "all",
  sort: "createdAt",
  order: "desc",
  page: 1,
  pageSize: 10,
};

export const parseRequestQuery = (params: URLSearchParams): { query: RequestQuery; issues: string[] } => {
  const issues: string[] = [];

  const oneOf = <T extends string>(name: string, allowed: readonly T[], fallback: T): T => {
    const raw = params.get(name);
    if (raw === null) return fallback;
    const match = allowed.find((value) => value === raw);
    if (match === undefined) issues.push(`${name} must be one of: ${allowed.join(", ")}`);
    return match ?? fallback;
  };

  const search = (params.get("search") ?? "").trim();
  if (search.length > MAX_SEARCH_LENGTH) issues.push(`search must be at most ${MAX_SEARCH_LENGTH} characters`);

  const rawPage = params.get("page");
  let page = DEFAULT_REQUEST_QUERY.page;
  if (rawPage !== null) {
    if (/^[1-9]\d{0,5}$/.test(rawPage)) page = Number(rawPage);
    else issues.push("page must be a positive integer");
  }

  const pageSize = oneOf("pageSize", PAGE_SIZES.map(String), String(DEFAULT_REQUEST_QUERY.pageSize));

  return {
    query: {
      search: search.slice(0, MAX_SEARCH_LENGTH),
      status: oneOf("status", ["all", ...REQUEST_STATUSES], DEFAULT_REQUEST_QUERY.status),
      sort: oneOf("sort", SORT_FIELDS, DEFAULT_REQUEST_QUERY.sort),
      order: oneOf("order", ["asc", "desc"], DEFAULT_REQUEST_QUERY.order),
      page,
      pageSize: Number(pageSize),
    },
    issues,
  };
};

export const serializeRequestQuery = (query: RequestQuery): string => {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULT_REQUEST_QUERY) as (keyof RequestQuery)[]) {
    if (query[key] !== DEFAULT_REQUEST_QUERY[key]) params.set(key, String(query[key]));
  }
  return params.toString();
};
