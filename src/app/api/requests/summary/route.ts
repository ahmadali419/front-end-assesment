import { json, requirePermission, route } from "@/server/http";
import { getRuntime } from "@/server/runtime";

export const GET = route((request) => {
  requirePermission(request, "request:read");
  return json(getRuntime().store.summary());
});
