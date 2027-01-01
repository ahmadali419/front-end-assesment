"use client";

import { RelativeTime } from "@/components/atoms/relative-time";
import { StatusBadge } from "@/components/atoms/status-badge";
import { SectionBoundary } from "@/components/molecules/section-boundary";
import { Badge } from "@/components/ui/badge";
import { useNow } from "@/hooks/use-now";
import type { Provider } from "@/lib/domain";
import { isLocationStale } from "@/lib/format";
import { cn } from "@/lib/utils";
import { LazyMap } from "./lazy-map";

export const ProviderView = ({
  providers,
  selectedId,
  onSelect,
}: {
  providers: Provider[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) => {
  const now = useNow();
  return (
    <div className="grid lg:h-112 lg:grid-cols-[1fr_21rem]">
      <div className="h-80 lg:h-full">
        <SectionBoundary title="The map">
          <LazyMap
            label="Map of provider locations"
            selectedId={selectedId}
            onSelect={onSelect}
            markers={providers.map((provider) => ({
              id: provider.id,
              label: provider.name,
              position: provider.position,
              tone: provider.status,
              stale: isLocationStale(provider, now),
            }))}
          />
        </SectionBoundary>
      </div>
      <ul aria-label="Providers" className="max-h-80 divide-y overflow-y-auto border-t lg:max-h-full lg:border-t-0 lg:border-l">
        {providers.map((provider) => {
          const selected = provider.id === selectedId;
          return (
            <li key={provider.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(provider.id)}
                className={cn(
                  "flex w-full items-start justify-between gap-3 px-4 py-3 text-left focus-ring transition-colors duration-150 hover:bg-muted/60 focus-visible:ring-inset",
                  selected && "bg-accent",
                )}
              >
                <span>
                  <span className="block text-sm font-medium">{provider.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    Located <RelativeTime iso={provider.locationUpdatedAt} />
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <StatusBadge status={provider.status} />
                  {isLocationStale(provider, now) && (
                    <Badge className="border border-dashed border-pending text-pending">Stale location</Badge>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
