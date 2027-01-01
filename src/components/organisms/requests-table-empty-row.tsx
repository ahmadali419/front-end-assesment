import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";

interface EmptyRowProps {
  columnCount: number;
  filtered: boolean;
  onClearFilters: () => void;
}

export const EmptyRow = ({ columnCount, filtered, onClearFilters }: EmptyRowProps) => {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={columnCount} className="py-12 text-center whitespace-normal">
        <p className="font-medium">{filtered ? "No requests match these filters" : "No requests yet"}</p>
        {filtered && (
          <Button variant="outline" size="sm" className="mt-3" onClick={onClearFilters}>
            Clear filters
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
};
