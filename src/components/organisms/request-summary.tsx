"use client";

import { ErrorState } from "@/components/molecules/error-state";
import { StatusStatCard } from "@/components/molecules/status-stat-card";
import { useRequestSummary } from "@/hooks/use-operations-data";
import { REQUEST_STATUSES } from "@/lib/domain";

export const RequestSummary = () => {
  const { data, isError, error, refetch } = useRequestSummary();

  if (!data && isError) {
    return (
      <div className="panel-plain">
        <ErrorState title="Request counts could not be loaded" message={error.message} onRetry={() => void refetch()} />
      </div>
    );
  }

  const total = data ? REQUEST_STATUSES.reduce((sum, status) => sum + data[status], 0) : 0;

  return (
    <section aria-label="Requests by status" aria-busy={!data}>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {REQUEST_STATUSES.map((status) => (
          <StatusStatCard key={status} status={status} count={data?.[status]} total={total} />
        ))}
      </dl>
    </section>
  );
};
