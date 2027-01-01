"use client";

import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { ErrorState } from "@/components/molecules/error-state";
import { SectionBoundary } from "@/components/molecules/section-boundary";
import { TablePagination } from "@/components/molecules/table-pagination";
import { useCan } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Table } from "@/components/ui/table";
import { useRequests } from "@/hooks/use-operations-data";
import { useRequestQuery } from "@/hooks/use-request-query";
import type { ServiceRequest } from "@/lib/domain";
import type { SortField } from "@/lib/request-query";
import { cn } from "@/lib/utils";
import { RequestsTableBody } from "./requests-table-body";
import { actionsColumn, dataColumns } from "./requests-table-columns";
import { RequestsTableFilters } from "./requests-table-filters";
import { RequestsTableHeader } from "./requests-table-header";
import { RowCancelDialog } from "./row-cancel-dialog";

const NO_ROWS: ServiceRequest[] = [];

export const RequestsTable = () => {
  const { query, update } = useRequestQuery();
  const { data, error, isError, isFetching, isPlaceholderData, refetch } = useRequests(query);
  const canCancel = useCan("request:cancel");
  const [requestToCancel, setRequestToCancel] = useState<ServiceRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const columns = useMemo(() => {
    if (!canCancel) return dataColumns;
    const openDialog = (request: ServiceRequest) => {
      setRequestToCancel(request);
      setDialogOpen(true);
    };
    return [...dataColumns, actionsColumn(openDialog)];
  }, [canCancel]);

  const table = useReactTable({
    data: data?.items ?? NO_ROWS,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (request) => request.id,
    manualFiltering: true,
    manualSorting: true,
    manualPagination: true,
    enableSortingRemoval: false,
    sortDescFirst: false,
    rowCount: data?.meta.total ?? 0,
    state: { sorting: [{ id: query.sort, desc: query.order === "desc" }] },
    onSortingChange: (updater) => {
      const current = [{ id: query.sort as string, desc: query.order === "desc" }];
      const next = (typeof updater === "function" ? updater(current) : updater)[0];
      if (next) update({ sort: next.id as SortField, order: next.desc ? "desc" : "asc" });
    },
  });

  return (
    <section
      aria-labelledby="requests-heading"
      className="panel rise-in motion-safe:delay-200"
    >
      <div className="panel-header">
        <div>
          <h2 id="requests-heading" className="panel-title">
            Requests
          </h2>
        </div>
        <RequestsTableFilters search={query.search} status={query.status} onChange={update} />
      </div>

      {isError && data && (
        <p role="alert" className="flex flex-wrap items-center gap-2 border-t bg-destructive/8 px-4 py-2 text-sm">
          These rows may be out of date because the last refresh failed.
          <Button variant="link" size="sm" className="h-auto p-0" onClick={() => void refetch()}>
            Try again
          </Button>
        </p>
      )}

      {isError && !data ? (
        <div className="border-t">
          <ErrorState title="Requests could not be loaded" message={error.message} onRetry={() => void refetch()} />
        </div>
      ) : (
        <>
          <div
            role="region"
            aria-label="Requests table"
            tabIndex={0}
            className="overflow-x-auto border-t focus-ring"
          >
            <Table aria-busy={isFetching} className={cn("transition-opacity duration-200", isPlaceholderData && "opacity-60")}>
              <RequestsTableHeader table={table} />
              <RequestsTableBody
                table={table}
                loading={!data}
                pageSize={query.pageSize}
                filtered={query.search !== "" || query.status !== "all"}
                onClearFilters={() => update({ search: "", status: "all" })}
              />
            </Table>
          </div>
          {data && <TablePagination meta={data.meta} onPageChange={(page) => update({ page })} />}
        </>
      )}

      {requestToCancel && (
        <SectionBoundary title="The cancel dialog">
          <RowCancelDialog
            key={requestToCancel.id}
            request={requestToCancel}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
          />
        </SectionBoundary>
      )}
    </section>
  );
};
