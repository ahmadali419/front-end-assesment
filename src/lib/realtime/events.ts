import type { Provider, ServiceRequest } from "../domain";

interface EventBase {
  eventId: string;
  sequence: number;
  entityId: string;
  occurredAt: string;
}

export interface RequestEvent extends EventBase {
  type: "request.updated" | "request.created";
  payload: Pick<ServiceRequest, "status" | "provider" | "updatedAt">;
}

export interface ProviderEvent extends EventBase {
  type: "provider.updated";
  payload: Pick<Provider, "status" | "position" | "locationUpdatedAt">;
}

export type LiveEvent = RequestEvent | ProviderEvent;

export interface HelloMessage {
  epoch: string;
  sequence: number;
  serverTime: string;
}
