import { describe, expect, it } from "vitest";
import type { LiveEvent } from "@/lib/realtime/events";
import { EventLedger } from "@/lib/realtime/event-ledger";
import { Simulator } from "@/server/simulator";
import { OperationsStore } from "@/server/store";

const run = (ticks: number) => {
  let now = Date.UTC(2026, 0, 1);
  const store = new OperationsStore({ now: () => now, epoch: "test" });
  const before = { requests: store.requests, providers: store.providers };
  const events: LiveEvent[] = [];
  store.subscribe((event) => events.push(event));
  const simulator = new Simulator(store, 0);
  for (let tick = 0; tick < ticks; tick++) {
    now += 2_000;
    simulator.tick();
  }
  return { store, before, events };
};

describe("simulator", () => {
  it("produces the same events on every run", () => {
    expect(run(60).events).toEqual(run(60).events);
  });

  it("keeps a client that replays its events identical to the API", () => {
    const { store, before, events } = run(200);
    const ledger = new EventLedger();
    const verdicts = events.map((event) => ledger.admit(event));

    expect(verdicts).toContain("duplicate");
    expect(verdicts).toContain("outdated");

    const requests = before.requests.map((request) => ledger.reconcileRequest(request));
    expect(requests).toEqual(store.requests.slice(0, requests.length));
    expect(before.providers.map((provider) => ledger.reconcileProvider(provider))).toEqual(store.providers);
  });

  it("numbers events without gaps", () => {
    const { store, events } = run(50);
    const sequences = new Set(events.map(({ sequence }) => sequence));
    expect(sequences.size).toBe(store.sequence);
  });
});
