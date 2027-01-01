"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLiveStore } from "@/hooks/use-live-store";
import { goToLogin } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-keys";
import { applyEventToCache } from "@/lib/realtime/apply-event";
import { EventLedger } from "@/lib/realtime/event-ledger";
import { helloSchema, liveEventSchema } from "@/lib/realtime/event-schema";
import { LiveConnection } from "@/lib/realtime/live-connection";

interface LiveContextValue {
  ledger: EventLedger;
  pause: () => void;
  resume: () => void;
}

const LiveContext = createContext<LiveContextValue | null>(null);

export const useLive = (): LiveContextValue => {
  const value = useContext(LiveContext);
  if (!value) throw new Error("useLive must be used inside LiveProvider");
  return value;
};

const LIST_REFRESH_MS = 1_000;

export const LiveProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const [ledger] = useState(() => new EventLedger());
  const connectionRef = useRef<LiveConnection | null>(null);

  useEffect(() => {
    const { setConnection, countIgnored, setServerTime } = useLiveStore.getState();
    let epoch: string | null = null;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;

    const scheduleListRefresh = () => {
      refreshTimer ??= setTimeout(() => {
        refreshTimer = undefined;
        void queryClient.invalidateQueries({ queryKey: queryKeys.requestLists });
        void queryClient.invalidateQueries({ queryKey: queryKeys.requestSummary });
      }, LIST_REFRESH_MS);
    };

    const connection = new LiveConnection({
      createSource: () => new EventSource("/api/events"),
      onStateChange: setConnection,
      onSessionExpired: () => goToLogin("expired"),
      onConnectionLost: () => void queryClient.invalidateQueries({ queryKey: queryKeys.session }),
      onHello: async (data) => {
        const hello = helloSchema.safeParse(data);
        if (!hello.success) return;
        if (epoch !== null && epoch !== hello.data.epoch) ledger.reset();
        epoch = hello.data.epoch;
        ledger.startFrom(hello.data.sequence);
        setServerTime(hello.data.serverTime);
        await queryClient.invalidateQueries();
      },
      onChange: (data) => {
        const parsed = liveEventSchema.safeParse(data);
        if (!parsed.success) return;
        const event = parsed.data;
        const missedEvents = ledger.hasGapBefore(event);
        const verdict = ledger.admit(event);
        if (verdict !== "apply") return countIgnored(verdict);

        applyEventToCache(queryClient, event);
        if (missedEvents) void queryClient.invalidateQueries();
        else if (event.type !== "provider.updated") scheduleListRefresh();
      },
    });

    connectionRef.current = connection;
    connection.connect();
    return () => {
      clearTimeout(refreshTimer);
      connection.dispose();
      connectionRef.current = null;
    };
  }, [ledger, queryClient]);

  const value = useMemo(
    () => ({
      ledger,
      pause: () => connectionRef.current?.pause(),
      resume: () => connectionRef.current?.connect(),
    }),
    [ledger],
  );

  return <LiveContext value={value}>{children}</LiveContext>;
};
