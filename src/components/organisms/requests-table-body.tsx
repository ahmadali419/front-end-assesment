import { flexRender, type Table } from "@tanstack/react-table";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import type { ServiceRequest } from "@/lib/domain";
import { EmptyRow } from "./requests-table-empty-row";
import { LoadingRows } from "./requests-table-loading-rows";

interface RequestsTableBodyProps {
  table: Table<ServiceRequest>;
  loading: boolean;
  pageSize: number;
  filtered: boolean;
  onClearFilters: () => void;
}

export const RequestsTableBody = ({ table, loading, pageSize, filtered, onClearFilters }: RequestsTableBodyProps) => {
  const { rows } = table.getRowModel();
  const columnCount = table.getVisibleLeafColumns().length;

  return (
    <TableBody>
      {loading && <LoadingRows count={pageSize} columnCount={columnCount} />}
      {rows.map((row) => (
        <TableRow key={row.id}>
          {row.getVisibleCells().map((cell) => (
            <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
          ))}
        </TableRow>
      ))}
      {!loading && rows.length === 0 && (
        <EmptyRow columnCount={columnCount} filtered={filtered} onClearFilters={onClearFilters} />
      )}
    </TableBody>
  );
};
