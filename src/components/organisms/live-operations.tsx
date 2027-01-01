"use client";

import { useState } from "react";
import { ConnectionIndicator } from "@/components/molecules/connection-indicator";
import { ErrorState } from "@/components/molecules/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useProviders } from "@/hooks/use-operations-data";
import { IgnoredEvents } from "./ignored-events";
import { ProviderView } from "./provider-view";

export const LiveOperations = () => {
  const { data: providers, error, isError, refetch } = useProviders();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <section
      aria-labelledby="live-heading"
      className="overflow-hidden panel rise-in motion-safe:delay-150"
    >
      <div className="panel-header border-b">
        <div>
          <h2 id="live-heading" className="panel-title">
            Provider locations
          </h2>
          <p className="panel-description">Current provider positions and availability</p>
        </div>
        <ConnectionIndicator />
      </div>
      {!providers && isError ? (
        <ErrorState title="Providers could not be loaded" message={error.message} onRetry={() => void refetch()} />
      ) : !providers ? (
        <Skeleton className="h-96 rounded-none lg:h-112" aria-label="Loading providers" />
      ) : providers.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No providers are registered yet.</p>
      ) : (
        <ProviderView providers={providers} selectedId={selectedId} onSelect={setSelectedId} />
      )}
      <IgnoredEvents />
    </section>
  );
};
