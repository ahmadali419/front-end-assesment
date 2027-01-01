import { create } from "zustand";
import type { ConnectionState } from "@/lib/realtime/live-connection";

interface LiveState {
  connection: ConnectionState;
  ignored: { duplicate: number; outdated: number };
  clockOffsetMs: number;
  setConnection: (connection: ConnectionState) => void;
  countIgnored: (kind: "duplicate" | "outdated") => void;
  setServerTime: (iso: string) => void;
}

export const useLiveStore = create<LiveState>((set) => ({
  connection: "connecting",
  ignored: { duplicate: 0, outdated: 0 },
  clockOffsetMs: 0,
  setConnection: (connection) => set({ connection }),
  countIgnored: (kind) => set(({ ignored }) => ({ ignored: { ...ignored, [kind]: ignored[kind] + 1 } })),
  setServerTime: (iso) => set({ clockOffsetMs: Date.parse(iso) - Date.now() }),
}));
