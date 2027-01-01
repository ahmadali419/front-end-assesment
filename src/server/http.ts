import type { ApiErrorBody, SessionInfo } from "@/lib/domain";
import { can, type Permission } from "@/lib/permissions";
import { config } from "./config";
import { getRuntime } from "./runtime";
import { SESSION_COOKIE } from "./session-cookie";

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: string[] | undefined;

  constructor(status: number, code: string, message: string, details?: string[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const json = (data: unknown, init: ResponseInit = {}): Response => {
  const headers = new Headers(init.headers);
  headers.set("Cache-Control", "no-store");
  return Response.json(data, { ...init, headers });
};

export const route = <Args extends unknown[]>(
  handler: (request: Request, ...args: Args) => Promise<Response> | Response,
) => {
  return async (request: Request, ...args: Args): Promise<Response> => {
    try {
      if (config.latencyMs > 0) await new Promise((resolve) => setTimeout(resolve, config.latencyMs));
      return await handler(request, ...args);
    } catch (error) {
      if (error instanceof HttpError) {
        const { status, code, message, details } = error;
        const body: ApiErrorBody = { error: { code, message, ...(details && { details }) } };
        return json(body, { status });
      }
      console.error("Unhandled API error", error);
      const body: ApiErrorBody = { error: { code: "internal_error", message: "The server could not handle this request." } };
      return json(body, { status: 500 });
    }
  };
};

export const readSessionToken = (request: Request): string | undefined => {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === SESSION_COOKIE) return value.join("=");
  }
  return undefined;
};

export const requireSession = (request: Request): SessionInfo => {
  const session = getRuntime().sessions.get(readSessionToken(request));
  if (!session) throw new HttpError(401, "unauthenticated", "Your session has ended. Sign in again.");
  return session;
};

export const requirePermission = (request: Request, permission: Permission): SessionInfo => {
  const session = requireSession(request);
  if (!can(session.user.role, permission)) {
    throw new HttpError(403, "forbidden", "Your role does not allow this action.");
  }
  return session;
};

export const assertSameOrigin = (request: Request) => {
  const host = request.headers.get("host") ?? new URL(request.url).host;
  const origin = request.headers.get("origin");
  let originHost: string | null = null;
  try {
    originHost = origin ? new URL(origin).host : null;
  } catch {
  }
  if (originHost !== host) throw new HttpError(403, "csrf_rejected", "This request came from another site.");
};

export const sessionCookie = (request: Request, value: string, maxAgeSeconds: number): string => {
  const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol;
  const secure = protocol.startsWith("https") ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`;
};
