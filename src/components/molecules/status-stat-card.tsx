import { CircleCheckIcon, CircleXIcon, Clock3Icon, TruckIcon, type LucideIcon } from "lucide-react";
import { STATUS_LABELS } from "@/components/atoms/status-badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { RequestStatus } from "@/lib/domain";
import { cn } from "@/lib/utils";

const STYLES: Record<RequestStatus, { icon: LucideIcon; tile: string; track: string; fill: string }> = {
  pending: { icon: Clock3Icon, tile: "bg-pending/12 text-pending", track: "bg-pending/15", fill: "bg-pending" },
  accepted: { icon: TruckIcon, tile: "bg-accepted/12 text-accepted", track: "bg-accepted/15", fill: "bg-accepted" },
  completed: {
    icon: CircleCheckIcon,
    tile: "bg-completed/12 text-completed",
    track: "bg-completed/15",
    fill: "bg-completed",
  },
  cancelled: {
    icon: CircleXIcon,
    tile: "bg-cancelled/12 text-cancelled",
    track: "bg-cancelled/15",
    fill: "bg-cancelled",
  },
};

interface StatusStatCardProps {
  status: RequestStatus;
  count?: number;
  total: number;
}

export const StatusStatCard = ({ status, count, total }: StatusStatCardProps) => {
  const { icon: Icon, tile, track, fill } = STYLES[status];
  const share = count !== undefined && total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <Card
      data-testid={`count-${status}`}
      className="flex flex-col p-4 transition-shadow duration-200 hover:shadow-md sm:p-5"
    >
      <dt className="flex items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
        {STATUS_LABELS[status]}
        <span aria-hidden className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", tile)}>
          <Icon className="size-4.5" />
        </span>
      </dt>
      <dd className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
        {count ?? <Skeleton className="h-9 w-14 sm:h-10" />}
      </dd>
      <dd className="mt-4 text-xs text-muted-foreground">
        <span aria-hidden className={cn("mb-2 block h-1.5 overflow-hidden rounded-full", track)}>
          <span
            className={cn("block h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500", fill)}
            style={{ width: `${share}%` }}
          />
        </span>
        {count === undefined ? <Skeleton className="h-4 w-24" /> : `${share}% of all requests`}
      </dd>
    </Card>
  );
};
