"use client";

import dynamic from "next/dynamic";
import {
  Building2Icon,
  CalendarDaysIcon,
  Clock3Icon,
  MapPinIcon,
  UserRoundIcon,
} from "lucide-react";
import { useState } from "react";
import { RelativeTime } from "@/components/atoms/relative-time";
import { StatusBadge } from "@/components/atoms/status-badge";
import { DetailItem } from "@/components/molecules/detail-item";
import { ErrorState } from "@/components/molecules/error-state";
import { SectionBoundary } from "@/components/molecules/section-boundary";
import { useCan } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { useRequest } from "@/hooks/use-operations-data";
import { ApiError } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import { LazyMap } from "./lazy-map";
import { PlaceText } from "./place-text";
import { RequestDetailsSkeleton } from "./request-details-skeleton";

const CancelRequestDialog = dynamic(() => import("./cancel-request-dialog"), { ssr: false });

export const RequestDetails = ({ id }: { id: string }) => {
  const { data: request, error, isError, refetch } = useRequest(id);
  const canCancel = useCan("request:cancel");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogRequested, setDialogRequested] = useState(false);

  if (!request) {
    if (!isError) return <RequestDetailsSkeleton />;
    const missing = error instanceof ApiError && error.status === 404;
    return (
      <div className="panel-plain">
        <ErrorState
          title={missing ? `Request ${id} does not exist` : "This request could not be loaded"}
          message={missing ? "Check the ID, or go back to all requests." : error.message}
          onRetry={missing ? undefined : () => void refetch()}
        />
      </div>
    );
  }

  return (
    <article className="overflow-hidden panel">
      <div className="flex flex-wrap items-center justify-between gap-4 page-banner border-b">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <p className="eyebrow">
              Request overview
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{request.id}</h1>
          </div>
          <span role="status">
            <StatusBadge status={request.status} className="px-3 py-1 font-semibold" />
          </span>
        </div>
        {request.status === "pending" &&
          (canCancel ? (
            <Button
              onClick={() => {
                setDialogRequested(true);
                setDialogOpen(true);
              }}
            >
              Cancel request
            </Button>
          ) : null)}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <section aria-labelledby="request-information-heading" className="p-5 sm:p-6">
          <h2 id="request-information-heading" className="mb-5 text-base font-semibold">
            Request information
          </h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            <DetailItem label="Customer" icon={<UserRoundIcon className="size-4" />}>
              {request.customer}
            </DetailItem>
            <DetailItem label="Assigned provider" icon={<Building2Icon className="size-4" />}>
              {request.provider?.name ?? "Not assigned"}
            </DetailItem>
            <DetailItem label="Pickup" icon={<MapPinIcon className="size-4" />}>
              <PlaceText place={request.pickup} />
            </DetailItem>
            <DetailItem label="Destination" icon={<MapPinIcon className="size-4" />}>
              <PlaceText place={request.destination} />
            </DetailItem>
            <DetailItem label="Created" icon={<CalendarDaysIcon className="size-4" />}>
              {formatDateTime(request.createdAt)}
            </DetailItem>
            <DetailItem label="Last updated" icon={<Clock3Icon className="size-4" />}>
              {formatDateTime(request.updatedAt)}{" "}
              <span className="font-normal text-muted-foreground">
                (<RelativeTime iso={request.updatedAt} />)
              </span>
            </DetailItem>
          </dl>
        </section>
        <section
          aria-labelledby="route-overview-heading"
          className="border-t bg-muted/20 p-5 sm:p-6 lg:border-t-0 lg:border-l"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="route-overview-heading" className="text-base font-semibold">
                Route overview
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {request.pickup.label} to {request.destination.label}
              </p>
            </div>
            <div aria-label="Map legend" className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2.5 rounded-full bg-completed" />
                Pickup
              </span>
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2.5 rounded-sm bg-accepted" />
                Destination
              </span>
            </div>
          </div>
          <div className="h-72 overflow-hidden rounded-lg border bg-muted sm:h-80">
            <SectionBoundary title="The map">
              <LazyMap
                label="Map of pickup and destination"
                markers={[
                  { id: "pickup", label: `Pickup: ${request.pickup.label}`, position: request.pickup, tone: "pickup" },
                  {
                    id: "destination",
                    label: `Destination: ${request.destination.label}`,
                    position: request.destination,
                    tone: "destination",
                  },
                ]}
              />
            </SectionBoundary>
          </div>
        </section>
      </div>

      {dialogRequested && (
        <SectionBoundary title="The cancel dialog">
          <CancelRequestDialog request={request} open={dialogOpen} onOpenChange={setDialogOpen} />
        </SectionBoundary>
      )}
    </article>
  );
};
