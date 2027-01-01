import { assertSameOrigin, readSessionToken, route, sessionCookie } from "@/server/http";
import { getRuntime } from "@/server/runtime";

export const POST = route((request) => {
  assertSameOrigin(request);
  getRuntime().sessions.destroy(readSessionToken(request));
  return new Response(null, { status: 204, headers: { "Set-Cookie": sessionCookie(request, "", 0) } });
});
