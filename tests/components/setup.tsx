import "@testing-library/jest-dom/vitest";
import { QueryClientProvider } from "@tanstack/react-query";
import { cleanup, configure, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, beforeEach, vi } from "vitest";
import { LiveProvider } from "@/components/providers/live-provider";
import { SessionProvider } from "@/components/providers/session-provider";
import type { Role, SessionInfo } from "@/lib/domain";
import { createQueryClient } from "@/lib/query-client";
import { parseRequestQuery } from "@/lib/request-query";
import { OperationsStore } from "@/server/store";

configure({ asyncUtilTimeout: 5_000 });

export class FakeEventSource {
  static current: FakeEventSource | null = null;
  #listeners = new Map<string, (event: { data: string }) => void>();
  constructor() {
    FakeEventSource.current = this;
  }
  addEventListener(type: string, listener: (event: { data: string }) => void) {
    this.#listeners.set(type, listener);
  }
  close() {}
  emit(type: string, data: unknown) {
    this.#listeners.get(type)?.({ data: JSON.stringify(data) });
  }
}

export const backend = {
  store: new OperationsStore(),
  listFails: false,
  cancelCalls: 0,
  role: "operations_admin" as Role,
};

const session = (): SessionInfo => ({
  user: { id: "user-test", name: "Test User", email: "user@example.test", role: backend.role },
  expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
});

const failure = (status: number, code: string, message: string) =>
  Response.json({ error: { code, message } }, { status });

const fakeFetch = async (input: string): Promise<Response> => {
  const url = new URL(input, "http://localhost");
  const path = url.pathname.replace("/api", "");
  const cancelled = /^\/requests\/([^/]+)\/cancel$/.exec(path);
  if (cancelled) {
    backend.cancelCalls += 1;
    await new Promise((resolve) => setTimeout(resolve, 20));
    const result = backend.store.cancelRequest(cancelled[1]!);
    return result.ok ? Response.json(result.request) : failure(409, "not_pending", "This request is already accepted.");
  }
  if (path === "/auth/me") return Response.json(session());
  if (path === "/requests") {
    if (backend.listFails) return failure(500, "internal_error", "The server could not handle this request.");
    return Response.json(backend.store.listRequests(parseRequestQuery(url.searchParams).query));
  }
  const request = backend.store.getRequest(path.replace("/requests/", ""));
  if (request) return Response.json(request);
  return failure(404, "not_found", "Not found");
};

beforeEach(() => {
  backend.store = new OperationsStore();
  backend.listFails = false;
  backend.cancelCalls = 0;
  backend.role = "operations_admin";
  window.history.replaceState(null, "", "/");
  vi.stubGlobal("fetch", fakeFetch);
  vi.stubGlobal("EventSource", FakeEventSource);
});
afterEach(cleanup);

export const renderWithProviders = (ui: ReactElement) => {
  const client = createQueryClient(() => {});
  client.setDefaultOptions({ queries: { retry: false } });
  return render(
    <QueryClientProvider client={client}>
      <SessionProvider initialSession={session()}>
        <LiveProvider>{ui}</LiveProvider>
      </SessionProvider>
    </QueryClientProvider>,
  );
};
