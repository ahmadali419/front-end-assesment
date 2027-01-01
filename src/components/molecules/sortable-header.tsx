import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "lucide-react";
import { TableHead } from "@/components/ui/table";

interface SortableHeaderProps {
  label: string;
  direction: false | "asc" | "desc";
  onSort: () => void;
}

export const SortableHeader = ({ label, direction, onSort }: SortableHeaderProps) => {
  const Icon = direction === "asc" ? ArrowUpIcon : direction === "desc" ? ArrowDownIcon : ChevronsUpDownIcon;
  return (
    <TableHead aria-sort={direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none"}>
      <button
        type="button"
        onClick={onSort}
        className="-mx-1 inline-flex h-8 items-center gap-1.5 rounded-sm px-1 focus-ring hover:text-primary"
      >
        {label}
        <Icon aria-hidden className={direction ? "size-3.5" : "size-3.5 opacity-40"} />
      </button>
    </TableHead>
  );
};
