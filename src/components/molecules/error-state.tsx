import { RotateCwIcon, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export const ErrorState = ({ title, message, onRetry, retryLabel = "Try again" }: ErrorStateProps) => {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <TriangleAlertIcon aria-hidden className="size-6 text-destructive" />
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        {message && <p className="max-w-prose text-sm text-muted-foreground">{message}</p>}
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RotateCwIcon aria-hidden />
          {retryLabel}
        </Button>
      )}
    </div>
  );
};
