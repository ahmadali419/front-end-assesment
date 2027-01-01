import { parseRequestQuery } from "@/lib/request-query";
import { HttpError, json, requirePermission, route } from "@/server/http";
import { getRuntime } from "@/server/runtime";

export const GET = route((request) => {
  requirePermission(request, "request:read");
  const { query, issues } = parseRequestQuery(new URL(request.url).searchParams);
  if (issues.length > 0) throw new HttpError(400, "invalid_query", "Some query parameters are not valid.", issues);
  return json(getRuntime().store.listRequests(query));
});
