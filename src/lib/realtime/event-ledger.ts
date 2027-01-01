import type { LiveEvent, ProviderEvent, RequestEvent } from "./events";
import type { Provider, ServiceRequest } from "../domain";

export type Verdict = "apply" | "duplicate" | "outdated";

const REMEMBERED_IDS = 1000;

export const patchRequest = (request: ServiceRequest, event: RequestEvent): ServiceRequest => {
  if (event.entityId !== request.id || event.sequence <= request.version) return request;
  return { ...request, ...event.payload, version: event.sequence };
};

export const patchProvider = (provider: Provider, event: ProviderEvent): Provider => {
  if (event.entityId !== provider.id || event.sequence <= provider.version) return provider;
  return { ...provider, ...event.payload, version: event.sequence };
};

export class EventLedger {
  #latest = new Map<string, LiveEvent>();
  #seen = new Set<string>();
  #lastSequence = 0;

  admit(event: LiveEvent): Verdict {
    if (this.#seen.has(event.eventId)) return "duplicate";
    this.#seen.add(event.eventId);
    if (this.#seen.size > REMEMBERED_IDS) {
      const oldest = this.#seen.values().next().value;
      if (oldest !== undefined) this.#seen.delete(oldest);
    }

    this.#lastSequence = Math.max(this.#lastSequence, event.sequence);

    const latest = this.#latest.get(event.entityId);
    if (latest && event.sequence <= latest.sequence) return "outdated";
    this.#latest.set(event.entityId, event);
    return "apply";
  }

  hasGapBefore(event: LiveEvent): boolean {
    return event.sequence > this.#lastSequence + 1;
  }

  reconcileRequest(request: ServiceRequest): ServiceRequest {
    const event = this.#latest.get(request.id);
    return event && event.type !== "provider.updated" ? patchRequest(request, event) : request;
  }

  reconcileProvider(provider: Provider): Provider {
    const event = this.#latest.get(provider.id);
    return event?.type === "provider.updated" ? patchProvider(provider, event) : provider;
  }

  startFrom(sequence: number) {
    this.#lastSequence = sequence;
  }

  reset() {
    this.#latest.clear();
    this.#seen.clear();
    this.#lastSequence = 0;
  }
}
