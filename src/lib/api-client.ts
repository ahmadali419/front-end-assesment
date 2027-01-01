import type { ApiErrorBody, Provider, RequestPage, RequestSummary, ServiceRequest, SessionInfo } from "./domain";
import { serializeRequestQuery, type RequestQuery } from "./request-query";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const send = async <T>(path: string, init?: RequestInit): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, { credentials: "same-origin", ...init });
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new ApiError(0, "network_error", "The server could not be reached. Check your connection.");
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      body?.error?.code ?? "unknown_error",
      body?.error?.message ?? "The server could not handle this request.",
    );
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
};

export const api = {
  login: (credentials: { email: string; password: string }) =>
    send<SessionInfo>("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    }),
  logout: () => send<void>("/auth/logout", { method: "POST" }),
  me: (signal?: AbortSignal) => send<SessionInfo>("/auth/me", { signal }),
  requests: (query: RequestQuery, signal?: AbortSignal) =>
    send<RequestPage>(`/requests?${serializeRequestQuery(query)}`, { signal }),
  requestSummary: (signal?: AbortSignal) => send<RequestSummary>("/requests/summary", { signal }),
  request: (id: string, signal?: AbortSignal) =>
    send<ServiceRequest>(`/requests/${encodeURIComponent(id)}`, { signal }),
  cancelRequest: (id: string) =>
    send<ServiceRequest>(`/requests/${encodeURIComponent(id)}/cancel`, { method: "POST" }),
  providers: (signal?: AbortSignal) => send<Provider[]>("/providers", { signal }),
};
