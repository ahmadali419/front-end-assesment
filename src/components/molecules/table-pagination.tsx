import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PageMeta } from "@/lib/domain";

export const TablePagination = ({ meta, onPageChange }: { meta: PageMeta; onPageChange: (page: number) => void }) => {
  const { page, pageCount, pageSize, total } = meta;
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  return (
    <nav aria-label="Request pages" className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
      <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {first} to {Math.min(page * pageSize, total)} of {total} requests
      </p>
      <div className="flex items-center gap-2">
        <Button variant="default" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeftIcon aria-hidden />
          Previous
        </Button>
        <span className="text-sm tabular-nums">
          Page {page} of {pageCount}
        </span>
        <Button variant="default" size="sm" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          Next
          <ChevronRightIcon aria-hidden />
        </Button>
      </div>
    </nav>
  );
};
