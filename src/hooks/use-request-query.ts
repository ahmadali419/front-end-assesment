"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { parseRequestQuery, serializeRequestQuery, type RequestQuery } from "@/lib/request-query";

export const useRequestQuery = () => {
  const searchParams = useSearchParams();
  const query = useMemo(
    () => parseRequestQuery(new URLSearchParams(searchParams.toString())).query,
    [searchParams],
  );

  const update = useCallback((change: Partial<RequestQuery>) => {
    const current = parseRequestQuery(new URLSearchParams(window.location.search)).query;
    const next = serializeRequestQuery({ ...current, page: 1, ...change });
    window.history.replaceState(null, "", next ? `?${next}` : window.location.pathname);
  }, []);

  return { query, update };
};
