import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LiveConnection, type ConnectionState, type EventSourceLike } from "@/lib/realtime/live-connection";

class FakeSource implements EventSourceLike {
  closed = false;
  #listeners = new Map<string, ((event: MessageEvent<string>) => void)[]>();
  addEventListener(type: string, listener: (event: MessageEvent<string>) => void) {
    this.#listeners.set(type, [...(this.#listeners.get(type) ?? []), listener]);
  }
  close() {
    this.closed = true;
  }
  emit(type: string, data: unknown = {}) {
    for (const listener of this.#listeners.get(type) ?? []) {
      listener({ data: JSON.stringify(data) } as MessageEvent<string>);
    }
  }
}

const setup = () => {
  const sources: FakeSource[] = [];
  const states: ConnectionState[] = [];
  const calls = { hello: 0, change: 0, expired: 0 };
  const connection = new LiveConnection({
    createSource: () => {
      const source = new FakeSource();
      sources.push(source);
      return source;
    },
    onHello: async () => void calls.hello++,
    onChange: () => void calls.change++,
    onSessionExpired: () => void calls.expired++,
    onConnectionLost: () => {},
    onStateChange: (state) => states.push(state),
  });
  return { connection, sources, states, calls };
};

const settle = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe("live connection", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("reconnects after an error and resynchronizes before it counts as live", async () => {
    const { connection, sources, states, calls } = setup();
    connection.connect();
    sources[0]!.emit("hello");
    await settle();
    expect(states).toEqual(["connecting", "syncing", "live"]);

    sources[0]!.emit("error");
    expect(states.at(-1)).toBe("reconnecting");
    expect(sources[0]!.closed).toBe(true);

    vi.advanceTimersByTime(1_500);
    expect(sources.length).toBe(2);
    sources[1]!.emit("hello");
    await settle();
    expect(calls.hello).toBe(2);
    expect(states.slice(-2)).toEqual(["syncing", "live"]);

    sources[0]!.emit("change");
    expect(calls.change).toBe(0);
    connection.dispose();
  });

  it("treats a long silence as a lost connection", async () => {
    const { connection, sources, states } = setup();
    connection.connect();
    sources[0]!.emit("hello");
    await settle();
    vi.advanceTimersByTime(20_000);
    sources[0]!.emit("heartbeat");
    vi.advanceTimersByTime(20_000);
    expect(states.at(-1)).toBe("live");
    vi.advanceTimersByTime(6_000);
    expect(states.at(-1)).toBe("reconnecting");
    connection.dispose();
  });

  it("stops for good when paused or when the session expires", () => {
    const { connection, sources, states, calls } = setup();
    connection.connect();
    connection.pause();
    vi.advanceTimersByTime(60_000);
    expect(states.at(-1)).toBe("paused");
    expect(sources.length).toBe(1);

    connection.connect();
    sources[1]!.emit("session_expired");
    vi.advanceTimersByTime(60_000);
    expect(calls.expired).toBe(1);
    expect(sources.length).toBe(2);
  });
});
