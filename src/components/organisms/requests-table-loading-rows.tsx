import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

export const LoadingRows = ({ count, columnCount }: { count: number; columnCount: number }) => {
  return Array.from({ length: count }, (_, row) => (
    <TableRow key={row}>
      <TableCell colSpan={columnCount}>
        <Skeleton className="h-5 w-full" />
      </TableCell>
    </TableRow>
  ));
};
