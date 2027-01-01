import { useSyncExternalStore } from "react";
import { useLiveStore } from "./use-live-store";

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let now = Date.now();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  timer ??= setInterval(() => {
    now = Date.now();
    listeners.forEach((notify) => notify());
  }, 1000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
};

const getSnapshot = () => {
  if (!timer && Date.now() - now >= 1000) now = Date.now();
  return now;
};

export const useNow = (): number => {
  const offset = useLiveStore((state) => state.clockOffsetMs);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot) + offset;
};
