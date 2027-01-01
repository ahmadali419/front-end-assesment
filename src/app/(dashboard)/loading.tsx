import { Skeleton } from "@/components/ui/skeleton";

const Loading = () => {
  return (
    <div role="status" aria-label="Loading page" className="space-y-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-28 rounded-lg" />
      <Skeleton className="h-120 rounded-lg" />
    </div>
  );
};

export default Loading;
