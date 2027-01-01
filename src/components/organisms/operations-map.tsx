"use client";

import "leaflet/dist/leaflet.css";
import { latLngBounds } from "leaflet";
import { useMemo } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import { MovingMarker, type MapMarker } from "./moving-marker";
import { PanToSelection } from "./pan-to-selection";

interface OperationsMapProps {
  label: string;
  markers: MapMarker[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

const TILE_URL = process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const OperationsMap = ({ label, markers, selectedId = null, onSelect }: OperationsMapProps) => {
  const bounds = useMemo(
    () => latLngBounds(markers.map(({ position }) => [position.lat, position.lng])).pad(0.15),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const selected = markers.find(({ id }) => id === selectedId);

  return (
    <div role="region" aria-label={label} className="isolate size-full">
      <MapContainer bounds={bounds} scrollWheelZoom={false} className="size-full">
        <TileLayer
          url={TILE_URL}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {markers.map((marker) => (
          <MovingMarker key={marker.id} marker={marker} selected={marker.id === selectedId} onSelect={onSelect} />
        ))}
        <PanToSelection id={selectedId} position={selected?.position} />
      </MapContainer>
    </div>
  );
};

export default OperationsMap;
