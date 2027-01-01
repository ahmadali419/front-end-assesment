import { Badge } from "@/components/ui/badge";
import type { ProviderStatus, RequestStatus } from "@/lib/domain";
import { cn } from "@/lib/utils";

type Status = RequestStatus | ProviderStatus;

export const STATUS_LABELS: Record<Status, string> = {
  pending: "Pending",
  accepted: "Accepted",
  completed: "Completed",
  cancelled: "Cancelled",
  available: "Available",
  busy: "On a job",
  offline: "Offline",
};

const TONES: Record<Status, string> = {
  pending: "bg-pending/12 text-pending",
  accepted: "bg-accepted/12 text-accepted",
  completed: "bg-completed/12 text-completed",
  cancelled: "bg-cancelled/12 text-cancelled",
  available: "bg-completed/12 text-completed",
  busy: "bg-accepted/12 text-accepted",
  offline: "bg-cancelled/12 text-cancelled",
};

export const StatusBadge = ({ status, className }: { status: Status; className?: string }) => {
  return <Badge className={cn(TONES[status], className)}>{STATUS_LABELS[status]}</Badge>;
};
