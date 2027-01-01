import { STATUS_LABELS } from "@/components/atoms/status-badge";
import { SearchField } from "@/components/molecules/search-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { REQUEST_STATUSES } from "@/lib/domain";
import type { RequestQuery } from "@/lib/request-query";

type Filters = Pick<RequestQuery, "search" | "status">;

interface RequestsTableFiltersProps extends Filters {
  onChange: (changes: Partial<Filters>) => void;
}

export const RequestsTableFilters = ({ search, status, onChange }: RequestsTableFiltersProps) => {
  return (
    <div className="flex w-full flex-wrap gap-2 sm:w-auto">
      <SearchField
        label="Search requests"
        placeholder="ID, customer or provider"
        value={search}
        onChange={(value) => onChange({ search: value })}
      />
      <Select value={status} onValueChange={(value) => onChange({ status: value as RequestQuery["status"] })}>
        <SelectTrigger aria-label="Filter by status" className="w-full sm:w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {REQUEST_STATUSES.map((option) => (
            <SelectItem key={option} value={option}>
              {STATUS_LABELS[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
