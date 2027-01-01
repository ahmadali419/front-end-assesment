import type { Coordinates, Provider } from "@/lib/domain";
import type { LiveEvent } from "@/lib/realtime/events";
import { createRandom } from "./random";
import { CUSTOMERS, PLACES } from "./seed";
import type { OperationsStore } from "./store";

const STEP_DEGREES = 0.0009;
const MIN_PENDING = 8;
const MAX_REQUESTS = 500;
const HISTORY_LIMIT = 60;

export const PATCHY_PROVIDER_ID = "PRV-07";

export class Simulator {
  #store: OperationsStore;
  #intervalMs: number;
  #random = createRandom(7);
  #tick = 0;
  #targets = new Map<string, Coordinates>();
  #history: LiveEvent[] = [];
  #viewers = 0;
  #timer: ReturnType<typeof setInterval> | undefined;

  constructor(store: OperationsStore, intervalMs: number) {
    this.#store = store;
    this.#intervalMs = intervalMs;
  }

  acquire(): () => void {
    this.#viewers += 1;
    if (this.#intervalMs > 0) this.#timer ??= setInterval(() => this.tick(), this.#intervalMs);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.#viewers -= 1;
      if (this.#viewers === 0) {
        clearInterval(this.#timer);
        this.#timer = undefined;
      }
    };
  }

  tick() {
    this.#tick += 1;
    const stopRecording = this.#store.subscribe((event) => this.#history.push(event));
    try {
      this.#moveProviders();
      if (this.#tick % 10 === 5) this.#acceptOldestPending();
      if (this.#tick % 10 === 0) this.#completeOldestAccepted();
      this.#topUpPending();
    } finally {
      stopRecording();
    }
    this.#history = this.#history.slice(-HISTORY_LIMIT);

    const newest = this.#history.at(-1);
    const oldest = this.#history[0];
    if (this.#tick % 6 === 0 && newest) this.#store.redeliver(newest);
    if (this.#tick % 9 === 0 && oldest) {
      this.#store.redeliver({ ...oldest, eventId: `${oldest.eventId}-late-${this.#tick}` });
    }
  }

  #moveProviders() {
    const signalLost = this.#tick % 30 >= 15;
    for (const provider of this.#store.providers) {
      if (provider.status === "offline") continue;
      if (provider.id === PATCHY_PROVIDER_ID && signalLost) continue;
      this.#store.moveProvider(provider.id, this.#nextPosition(provider));
    }
  }

  #nextPosition({ id, position }: Provider): Coordinates {
    let target = this.#targets.get(id);
    if (!target || Math.hypot(target.lat - position.lat, target.lng - position.lng) < STEP_DEGREES) {
      const place = this.#pick(PLACES);
      target = {
        lat: place.lat + (this.#random() - 0.5) * 0.01,
        lng: place.lng + (this.#random() - 0.5) * 0.016,
      };
      this.#targets.set(id, target);
    }
    const lat = target.lat - position.lat;
    const lng = target.lng - position.lng;
    const scale = Math.min(1, STEP_DEGREES / (Math.hypot(lat, lng) || 1));
    return { lat: position.lat + lat * scale, lng: position.lng + lng * scale };
  }

  #acceptOldestPending() {
    const request = this.#store.requests.find(({ status }) => status === "pending");
    const provider = this.#store.providers.find(({ status }) => status === "available");
    if (request && provider) this.#store.acceptRequest(request.id, provider.id);
  }

  #completeOldestAccepted() {
    const request = this.#store.requests.find(({ status }) => status === "accepted");
    if (request) this.#store.completeRequest(request.id);
  }

  #topUpPending() {
    if (this.#store.summary().pending >= MIN_PENDING || this.#store.requests.length >= MAX_REQUESTS) return;
    const pickup = this.#pick(PLACES);
    const destination = this.#pick(PLACES.filter((place) => place !== pickup));
    this.#store.createRequest({ customer: this.#pick(CUSTOMERS), pickup, destination });
  }

  #pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.#random() * items.length)] as T;
  }
}
