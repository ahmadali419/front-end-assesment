"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import type { Coordinates } from "@/lib/domain";

export const PanToSelection = ({ id, position }: { id: string | null; position?: Coordinates }) => {
  const map = useMap();
  useEffect(() => {
    if (id && position) map.panTo(position);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, map]);
  return null;
};
