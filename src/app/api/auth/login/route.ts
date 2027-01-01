import { credentialsSchema } from "@/lib/credentials";
import { config } from "@/server/config";
import { assertSameOrigin, HttpError, json, readSessionToken, route, sessionCookie } from "@/server/http";
import { getRuntime } from "@/server/runtime";
import { verifyCredentials } from "@/server/users";

export const POST = route(async (request) => {
  assertSameOrigin(request);
  const parsed = credentialsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new HttpError(400, "invalid_body", "Enter an email and a password.");

  const user = verifyCredentials(parsed.data.email, parsed.data.password);
  if (!user) throw new HttpError(401, "invalid_credentials", "The email or password is incorrect.");

  const { sessions } = getRuntime();
  sessions.destroy(readSessionToken(request));
  const { token, expiresAt } = sessions.create(user, config.sessionTtlMs);
  return json(
    { user, expiresAt: new Date(expiresAt).toISOString() },
    { headers: { "Set-Cookie": sessionCookie(request, token, Math.ceil(config.sessionTtlMs / 1000)) } },
  );
});
