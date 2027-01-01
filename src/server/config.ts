const readNumber = (name: string, fallback: number): number => {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
};

export const config = {
  get sessionTtlMs() {
    return Math.max(1, readNumber("SESSION_TTL_SECONDS", 1800)) * 1000;
  },
  get simulatorIntervalMs() {
    return readNumber("SIMULATOR_INTERVAL_MS", 2000);
  },
  get latencyMs() {
    return readNumber("MOCK_LATENCY_MS", 250);
  },
};
