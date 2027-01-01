export type ConnectionState = "connecting" | "syncing" | "live" | "reconnecting" | "paused";

export interface EventSourceLike {
  addEventListener(type: string, listener: (event: MessageEvent<string>) => void): void;
  close(): void;
}

interface Options {
  createSource: () => EventSourceLike;
  onHello: (data: unknown) => Promise<void>;
  onChange: (data: unknown) => void;
  onSessionExpired: () => void;
  onConnectionLost: () => void;
  onStateChange: (state: ConnectionState) => void;
}

const FIRST_RETRY_MS = 1_000;
const MAX_RETRY_MS = 15_000;
const SILENCE_LIMIT_MS = 25_000;

export class LiveConnection {
  #options: Options;
  #source: EventSourceLike | null = null;
  #retryTimer: ReturnType<typeof setTimeout> | undefined;
  #silenceTimer: ReturnType<typeof setTimeout> | undefined;
  #failures = 0;

  constructor(options: Options) {
    this.#options = options;
  }

  connect() {
    this.#stop();
    this.#options.onStateChange(this.#failures > 0 ? "reconnecting" : "connecting");

    const source = this.#options.createSource();
    this.#source = source;
    this.#watchForSilence();

    const listen = (type: string, handler: (data: unknown) => void) =>
      source.addEventListener(type, (event) => {
        if (this.#source !== source) return;
        this.#watchForSilence();
        let data: unknown;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }
        handler(data);
      });

    listen("hello", async (data) => {
      this.#options.onStateChange("syncing");
      await this.#options.onHello(data);
      if (this.#source !== source) return;
      this.#failures = 0;
      this.#options.onStateChange("live");
    });
    listen("change", (data) => this.#options.onChange(data));
    listen("heartbeat", () => {});
    listen("session_expired", () => {
      this.#stop();
      this.#options.onSessionExpired();
    });
    source.addEventListener("error", () => {
      if (this.#source === source) this.#retry();
    });
  }

  pause() {
    this.#stop();
    this.#failures = 0;
    this.#options.onStateChange("paused");
  }

  dispose() {
    this.#stop();
  }

  #retry() {
    this.#stop();
    const delay = Math.min(MAX_RETRY_MS, FIRST_RETRY_MS * 2 ** this.#failures);
    this.#failures += 1;
    this.#options.onStateChange("reconnecting");
    this.#options.onConnectionLost();
    this.#retryTimer = setTimeout(() => this.connect(), delay * (0.8 + Math.random() * 0.4));
  }

  #watchForSilence() {
    clearTimeout(this.#silenceTimer);
    this.#silenceTimer = setTimeout(() => this.#retry(), SILENCE_LIMIT_MS);
  }

  #stop() {
    clearTimeout(this.#retryTimer);
    clearTimeout(this.#silenceTimer);
    this.#source?.close();
    this.#source = null;
  }
}
