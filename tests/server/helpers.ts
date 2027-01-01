import { SESSION_COOKIE } from "@/server/session-cookie";
import { getRuntime } from "@/server/runtime";
import { findUser } from "@/server/users";

const ORIGIN = "http://localhost:3000";

export const signIn = (role: "admin" | "viewer", ttlMs = 60_000): string => {
  const user = findUser(`usr-${role}`);
  if (!user) throw new Error(`No ${role} test user`);
  return `${SESSION_COOKIE}=${getRuntime().sessions.create(user, ttlMs).token}`;
};

export const apiRequest = (
  path: string,
  options: { method?: string; cookie?: string; origin?: string | null; body?: unknown } = {},
): Request => {
  const headers = new Headers({ host: "localhost:3000" });
  if (options.cookie) headers.set("cookie", options.cookie);
  if (options.origin !== null) headers.set("origin", options.origin ?? ORIGIN);
  return new Request(`${ORIGIN}/api${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
};

export const withId = (id: string) => ({ params: Promise.resolve({ id }) });
