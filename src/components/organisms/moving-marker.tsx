"use client";

import { divIcon } from "leaflet";
import { useMemo } from "react";
import { Marker, Tooltip } from "react-leaflet";
import type { Coordinates } from "@/lib/domain";
import { formatCoordinates } from "@/lib/format";

export interface MapMarker {
  id: string;
  label: string;
  position: Coordinates;
  tone: "available" | "busy" | "offline" | "pickup" | "destination";
  stale?: boolean;
}

export const MovingMarker = ({
  marker,
  selected,
  onSelect,
}: {
  marker: MapMarker;
  selected: boolean;
  onSelect?: (id: string) => void;
}) => {
  const { id, label, position, tone, stale = false } = marker;
  const icon = useMemo(
    () =>
      divIcon({
        className: "map-pin",
        html: `<span data-tone="${tone}" data-stale="${stale}" data-selected="${selected}"></span>`,
        iconSize: [28, 28],
      }),
    [tone, stale, selected],
  );
  return (
    <Marker
      position={position}
      icon={icon}
      title={label}
      zIndexOffset={selected ? 1000 : 0}
      eventHandlers={{ click: () => onSelect?.(id) }}
    >
      <Tooltip direction="top" offset={[0, -12]}>
        <strong>{label}</strong>
        <br />
        {formatCoordinates(position)}
        {stale && " (last known)"}
      </Tooltip>
    </Marker>
  );
};
