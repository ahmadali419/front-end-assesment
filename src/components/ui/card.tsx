import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const Card = ({ className, ...props }: ComponentProps<"div">) => {
  return <div data-slot="card" className={cn("panel p-5 text-card-foreground", className)} {...props} />;
};

export { Card };
