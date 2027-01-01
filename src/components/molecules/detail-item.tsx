import type { ReactNode } from "react";

export const DetailItem = ({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) => {
  return (
    <div className="min-w-0 panel-plain p-4 transition-colors hover:bg-background/70">
      <dt className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <span aria-hidden className="flex size-7 items-center justify-center rounded-md bg-accent text-accent-foreground">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="mt-3 break-words text-sm leading-relaxed font-semibold">{children}</dd>
    </div>
  );
};
