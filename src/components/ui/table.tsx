import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const Table = ({ className, ...props }: ComponentProps<"table">) => {
  return <table data-slot="table" className={cn("w-full caption-bottom text-sm", className)} {...props} />;
};

const TableHeader = ({ className, ...props }: ComponentProps<"thead">) => {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b", className)} {...props} />;
};

const TableBody = ({ className, ...props }: ComponentProps<"tbody">) => {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
};

const TableRow = ({ className, ...props }: ComponentProps<"tr">) => {
  return <tr data-slot="table-row" className={cn("border-b hover:bg-muted/50", className)} {...props} />;
};

const TableHead = ({ className, ...props }: ComponentProps<"th">) => {
  return (
    <th
      data-slot="table-head"
      className={cn("h-11 px-3 text-left align-middle font-medium whitespace-nowrap", className)}
      {...props}
    />
  );
};

const TableCell = ({ className, ...props }: ComponentProps<"td">) => {
  return <td data-slot="table-cell" className={cn("p-3 align-middle whitespace-nowrap", className)} {...props} />;
};

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell };
