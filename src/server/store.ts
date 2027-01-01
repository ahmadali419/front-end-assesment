import type { Coordinates, Provider, RequestPage, RequestSummary, ServiceRequest } from "@/lib/domain";
import type { LiveEvent } from "@/lib/realtime/events";
import type { RequestQuery } from "@/lib/request-query";
import { createSeed, FIRST_REQUEST_NUMBER, requestId } from "./seed";

export type CancelResult =
  | { ok: true; request: ServiceRequest }
  | { ok: false; reason: "not_found" }
  | { ok: false; reason: "not_pending"; request: ServiceRequest };

type Listener = (event: LiveEvent) => void;

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export class OperationsStore {
  readonly epoch: string;
  #now: () => number;
  #sequence = 0;
  #requests: Map<string, ServiceRequest>;
  #providers: Map<string, Provider>;
  #listeners = new Set<Listener>();

  constructor(options: { now?: () => number; epoch?: string } = {}) {
    this.#now = options.now ?? Date.now;
    this.epoch = options.epoch ?? crypto.randomUUID();
    const seed = createSeed(this.#now());
    this.#requests = new Map(seed.requests.map((request) => [request.id, request]));
    this.#providers = new Map(seed.providers.map((provider) => [provider.id, provider]));
  }

  get sequence() {
    return this.#sequence;
  }

  get requests(): ServiceRequest[] {
    return [...this.#requests.values()];
  }

  get providers(): Provider[] {
    return [...this.#providers.values()];
  }

  getRequest(id: string) {
    return this.#requests.get(id);
  }

  summary(): RequestSummary {
    const counts: RequestSummary = { pending: 0, accepted: 0, completed: 0, cancelled: 0 };
    for (const request of this.#requests.values()) counts[request.status] += 1;
    return counts;
  }

  listRequests(query: RequestQuery): RequestPage {
    const needle = query.search.toLowerCase();
    const matches = this.requests.filter(
      (request) =>
        (query.status === "all" || request.status === query.status) &&
        (needle === "" ||
          [request.id, request.customer, request.provider?.name ?? ""].some((text) =>
            text.toLowerCase().includes(needle),
          )),
    );

    const direction = query.order === "asc" ? 1 : -1;
    const sortValue = (request: ServiceRequest) =>
      query.sort === "provider" ? (request.provider?.name ?? "") : request[query.sort];
    matches.sort(
      (a, b) =>
        direction * collator.compare(sortValue(a), sortValue(b)) || collator.compare(a.id, b.id),
    );

    const pageCount = Math.max(1, Math.ceil(matches.length / query.pageSize));
    const page = Math.min(query.page, pageCount);
    const start = (page - 1) * query.pageSize;
    return {
      items: matches.slice(start, start + query.pageSize),
      meta: { page, pageSize: query.pageSize, total: matches.length, pageCount },
    };
  }

  cancelRequest(id: string): CancelResult {
    const request = this.#requests.get(id);
    if (!request) return { ok: false, reason: "not_found" };
    if (request.status !== "pending") return { ok: false, reason: "not_pending", request };
    return { ok: true, request: this.#updateRequest(request, { status: "cancelled" }) };
  }

  acceptRequest(id: string, providerId: string): boolean {
    const request = this.#requests.get(id);
    const provider = this.#providers.get(providerId);
    if (request?.status !== "pending" || provider?.status !== "available") return false;
    this.#updateRequest(request, { status: "accepted", provider: { id: provider.id, name: provider.name } });
    this.#updateProvider(provider, { status: "busy" });
    return true;
  }

  completeRequest(id: string): boolean {
    const request = this.#requests.get(id);
    if (request?.status !== "accepted") return false;
    this.#updateRequest(request, { status: "completed" });
    const provider = request.provider && this.#providers.get(request.provider.id);
    if (provider?.status === "busy") this.#updateProvider(provider, { status: "available" });
    return true;
  }

  moveProvider(id: string, position: Coordinates) {
    const provider = this.#providers.get(id);
    if (provider) {
      this.#updateProvider(provider, { position, locationUpdatedAt: new Date(this.#now()).toISOString() });
    }
  }

  createRequest(input: Pick<ServiceRequest, "customer" | "pickup" | "destination">): ServiceRequest {
    const timestamp = new Date(this.#now()).toISOString();
    const request: ServiceRequest = {
      ...input,
      id: requestId(FIRST_REQUEST_NUMBER + this.#requests.size),
      provider: null,
      status: "pending",
      createdAt: timestamp,
      updatedAt: timestamp,
      version: this.#sequence + 1,
    };
    this.#requests.set(request.id, request);
    this.#emitRequest("request.created", request);
    return request;
  }

  subscribe(listener: Listener): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  redeliver(event: LiveEvent) {
    for (const listener of this.#listeners) listener(event);
  }

  #updateRequest(request: ServiceRequest, change: Partial<Pick<ServiceRequest, "status" | "provider">>) {
    const next: ServiceRequest = {
      ...request,
      ...change,
      updatedAt: new Date(this.#now()).toISOString(),
      version: this.#sequence + 1,
    };
    this.#requests.set(next.id, next);
    this.#emitRequest("request.updated", next);
    return next;
  }

  #updateProvider(
    provider: Provider,
    change: Partial<Pick<Provider, "status" | "position" | "locationUpdatedAt">>,
  ) {
    const next: Provider = { ...provider, ...change, version: this.#sequence + 1 };
    this.#providers.set(next.id, next);
    this.#emit({
      ...this.#envelope(next.id),
      type: "provider.updated",
      payload: { status: next.status, position: next.position, locationUpdatedAt: next.locationUpdatedAt },
    });
  }

  #emitRequest(type: "request.created" | "request.updated", request: ServiceRequest) {
    this.#emit({
      ...this.#envelope(request.id),
      type,
      payload: { status: request.status, provider: request.provider, updatedAt: request.updatedAt },
    });
  }

  #envelope(entityId: string) {
    const sequence = ++this.#sequence;
    return { eventId: `evt-${sequence}`, sequence, entityId, occurredAt: new Date(this.#now()).toISOString() };
  }

  #emit(event: LiveEvent) {
    for (const listener of this.#listeners) listener(event);
  }
}
