"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export const LazyMap = dynamic(() => import("./operations-map"), {
  ssr: false,
  loading: () => <Skeleton className="size-full rounded-none" aria-label="Loading map" />,
});
