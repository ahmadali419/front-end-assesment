import { describe, expect, it } from "vitest";
import type { ServiceRequest } from "@/lib/domain";
import type { RequestEvent } from "@/lib/realtime/events";
import { EventLedger, patchRequest } from "@/lib/realtime/event-ledger";

const request: ServiceRequest = {
  id: "REQ-1",
  customer: "Test Customer",
  provider: null,
  status: "pending",
  pickup: { label: "A", lat: 1, lng: 1 },
  destination: { label: "B", lat: 2, lng: 2 },
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  version: 0,
};

const event = (sequence: number, status: ServiceRequest["status"], eventId = `evt-${sequence}`): RequestEvent => ({
  eventId,
  sequence,
  entityId: "REQ-1",
  type: "request.updated",
  occurredAt: "2026-01-01T00:01:00.000Z",
  payload: { status, provider: null, updatedAt: "2026-01-01T00:01:00.000Z" },
});

describe("event ledger", () => {
  it("applies a new event and ignores its duplicate", () => {
    const ledger = new EventLedger();
    expect(ledger.admit(event(5, "accepted"))).toBe("apply");
    expect(ledger.admit(event(5, "accepted"))).toBe("duplicate");
  });

  it("does not let an older event overwrite newer state", () => {
    const ledger = new EventLedger();
    ledger.admit(event(5, "completed"));
    expect(ledger.admit(event(4, "accepted"))).toBe("outdated");
    expect(ledger.reconcileRequest(request).status).toBe("completed");
  });

  it("leaves a record alone when the API already returned something newer", () => {
    const fromApi = { ...request, status: "cancelled" as const, version: 9 };
    expect(patchRequest(fromApi, event(8, "accepted"))).toBe(fromApi);
  });

  it("corrects a slow API response that a newer event overtook", () => {
    const ledger = new EventLedger();
    ledger.admit(event(7, "cancelled"));
    const reconciled = ledger.reconcileRequest({ ...request, version: 3 });
    expect(reconciled.status).toBe("cancelled");
    expect(reconciled.version).toBe(7);
  });

  it("notices missing events", () => {
    const ledger = new EventLedger();
    ledger.startFrom(10);
    expect(ledger.hasGapBefore(event(11, "accepted"))).toBe(false);
    expect(ledger.hasGapBefore(event(13, "accepted"))).toBe(true);
  });

  it("accepts low sequence numbers again after a server restart", () => {
    const ledger = new EventLedger();
    ledger.admit(event(500, "accepted"));
    ledger.reset();
    expect(ledger.admit(event(1, "cancelled"))).toBe("apply");
  });
});
