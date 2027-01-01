"use client";

import { useNow } from "@/hooks/use-now";
import { formatAge, formatDateTime } from "@/lib/format";

export const RelativeTime = ({ iso }: { iso: string }) => {
  const now = useNow();
  return (
    <time dateTime={iso} title={formatDateTime(iso)} className="tabular-nums">
      {formatAge(iso, now)}
    </time>
  );
};
