import { createColumnHelper } from "@tanstack/react-table";
import { CircleXIcon } from "lucide-react";
import Link from "next/link";
import { RelativeTime } from "@/components/atoms/relative-time";
import { StatusBadge } from "@/components/atoms/status-badge";
import { Button } from "@/components/ui/button";
import type { ServiceRequest } from "@/lib/domain";

const column = createColumnHelper<ServiceRequest>();

export const dataColumns = [
  column.accessor("id", {
    header: "Request ID",
    cell: ({ getValue }) => (
      <Link
        href={`/requests/${encodeURIComponent(getValue())}`}
        className="rounded-sm font-medium text-primary underline underline-offset-4 focus-ring"
      >
        {getValue()}
      </Link>
    ),
  }),
  column.accessor("customer", { header: "Customer" }),
  column.accessor((request) => request.provider?.name, {
    id: "provider",
    header: "Provider",
    cell: ({ getValue }) => getValue() ?? <span className="text-muted-foreground">Not assigned</span>,
  }),
  column.accessor("status", { header: "Status", cell: ({ getValue }) => <StatusBadge status={getValue()} /> }),
  column.accessor("createdAt", { header: "Created", cell: ({ getValue }) => <RelativeTime iso={getValue()} /> }),
  column.accessor("updatedAt", { header: "Last updated", cell: ({ getValue }) => <RelativeTime iso={getValue()} /> }),
];

export const actionsColumn = (onCancel: (request: ServiceRequest) => void) =>
  column.display({
    id: "actions",
    header: "Actions",
    cell: ({ row: { original: request } }) =>
      request.status === "pending" && (
        <Button
          variant="ghost"
          size="icon-sm"
          className="-my-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Cancel request ${request.id}`}
          title="Cancel request"
          onClick={() => onCancel(request)}
        >
          <CircleXIcon aria-hidden />
        </Button>
      ),
  });
