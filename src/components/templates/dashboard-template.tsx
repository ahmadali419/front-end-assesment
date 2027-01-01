"use client";

import dynamic from "next/dynamic";
import { SectionBoundary } from "@/components/molecules/section-boundary";
import { RequestSummary } from "@/components/organisms/request-summary";
import { Skeleton } from "@/components/ui/skeleton";

const LiveOperations = dynamic(
  () => import("@/components/organisms/live-operations").then((module) => module.LiveOperations),
  { loading: () => <Skeleton className="h-120 rounded-lg" /> },
);
const RequestsTable = dynamic(
  () => import("@/components/organisms/requests-table").then((module) => module.RequestsTable),
  { loading: () => <Skeleton className="h-150 rounded-lg" /> },
);

export const DashboardTemplate = () => {
  return (
    <div className="space-y-6">
      <header className="page-banner relative isolate overflow-hidden rounded-xl border shadow-sm rise-in">
        <span aria-hidden className="absolute -top-20 -right-12 -z-10 size-56 rounded-full bg-primary/10 blur-3xl" />
        <p className="eyebrow">Operations overview</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Operations Dashboard</h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Live service request activity and provider locations.
        </p>
      </header>
      <div className="rise-in motion-safe:delay-75">
        <SectionBoundary title="Request counts">
          <RequestSummary />
        </SectionBoundary>
      </div>
      <SectionBoundary title="Provider locations">
        <LiveOperations />
      </SectionBoundary>
      <SectionBoundary title="The request list">
        <RequestsTable />
      </SectionBoundary>
    </div>
  );
};
