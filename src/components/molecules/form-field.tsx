import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps extends ComponentProps<typeof Input> {
  id: string;
  label: string;
  error?: string;
  trailingAction?: ReactNode;
}

export const FormField = ({ id, label, error, trailingAction, className, ...props }: FormFieldProps) => {
  const errorId = `${id}-error`;
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className={cn(trailingAction && "relative")}>
        <Input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(trailingAction && "pr-12", className)}
          {...props}
        />
        {trailingAction && <div className="absolute inset-y-0 right-1 flex items-center">{trailingAction}</div>}
      </div>
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};
