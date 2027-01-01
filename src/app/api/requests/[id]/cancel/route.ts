import { assertSameOrigin, HttpError, json, requirePermission, route } from "@/server/http";
import { getRuntime } from "@/server/runtime";

export const POST = route(async (request, { params }: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(request);
  requirePermission(request, "request:cancel");

  const result = getRuntime().store.cancelRequest((await params).id);
  if (result.ok) return json(result.request);
  if (result.reason === "not_found") throw new HttpError(404, "not_found", "No request has this ID.");
  throw new HttpError(
    409,
    "not_pending",
    `This request is already ${result.request.status}. Only pending requests can be cancelled.`,
  );
});
