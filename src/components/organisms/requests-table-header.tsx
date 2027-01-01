import type { Table } from "@tanstack/react-table";
import { SortableHeader } from "@/components/molecules/sortable-header";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ServiceRequest } from "@/lib/domain";

export const RequestsTableHeader = ({ table }: { table: Table<ServiceRequest> }) => {
  return (
    <TableHeader>
      {table.getHeaderGroups().map((group) => (
        <TableRow key={group.id} className="hover:bg-transparent">
          {group.headers.map((header) =>
            header.column.getCanSort() ? (
              <SortableHeader
                key={header.id}
                label={String(header.column.columnDef.header)}
                direction={header.column.getIsSorted()}
                onSort={() => header.column.toggleSorting()}
              />
            ) : (
              <TableHead key={header.id}>{String(header.column.columnDef.header)}</TableHead>
            ),
          )}
        </TableRow>
      ))}
    </TableHeader>
  );
};
