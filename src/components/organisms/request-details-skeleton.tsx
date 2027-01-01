import { Skeleton } from "@/components/ui/skeleton";

export const RequestDetailsSkeleton = () => {
  return (
    <div role="status" aria-label="Loading request" className="space-y-4 panel-plain p-5">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
};
