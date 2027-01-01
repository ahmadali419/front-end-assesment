"use client";

import { useLive } from "@/components/providers/live-provider";
import { Button } from "@/components/ui/button";
import { useLiveStore } from "@/hooks/use-live-store";
import type { ConnectionState } from "@/lib/realtime/live-connection";
import { cn } from "@/lib/utils";

const STATES: Record<ConnectionState, { label: string; dot: string }> = {
  connecting: { label: "Connecting", dot: "bg-pending" },
  syncing: { label: "Catching up", dot: "bg-pending" },
  live: { label: "Live", dot: "bg-completed" },
  reconnecting: { label: "Connection lost, reconnecting", dot: "bg-destructive" },
  paused: { label: "Live updates paused", dot: "bg-cancelled" },
};

export const ConnectionIndicator = () => {
  const connection = useLiveStore((state) => state.connection);
  const { pause, resume } = useLive();
  const { label, dot } = STATES[connection];
  const paused = connection === "paused";
  return (
    <div className="flex items-center gap-3">
      <p role="status" className="flex items-center gap-2 text-sm font-medium" data-testid="connection-state">
        <span aria-hidden className={cn("size-2.5 rounded-full", dot)} />
        {label}
      </p>
      <Button variant="default" size="sm" onClick={paused ? resume : pause}>
        {paused ? "Resume updates" : "Pause updates"}
      </Button>
    </div>
  );
};
