"use client";

import { useLiveStore } from "@/hooks/use-live-store";

export const IgnoredEvents = () => {
  const { duplicate, outdated } = useLiveStore((state) => state.ignored);
  return (
    <p className="border-t px-4 py-2 text-xs text-muted-foreground tabular-nums" data-testid="ignored-events">
      Ignored updates this session: {duplicate} repeated, {outdated} out of date
    </p>
  );
};
