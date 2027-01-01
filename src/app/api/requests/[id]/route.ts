import { HttpError, json, requirePermission, route } from "@/server/http";
import { getRuntime } from "@/server/runtime";

export const GET = route(async (request, { params }: { params: Promise<{ id: string }> }) => {
  requirePermission(request, "request:read");
  const found = getRuntime().store.getRequest((await params).id);
  if (!found) throw new HttpError(404, "not_found", "No request has this ID.");
  return json(found);
});
