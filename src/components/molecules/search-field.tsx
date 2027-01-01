"use client";

import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";

interface SearchFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export const SearchField = ({ label, placeholder, value, onChange }: SearchFieldProps) => {
  const [draft, setDraft] = useState(value);
  const [lastSent, setLastSent] = useState(value);
  const commit = useDebouncedCallback((next: string) => {
    setLastSent(next);
    onChange(next);
  }, 300);

  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (value !== lastSent) {
      setLastSent(value);
      setDraft(value);
    }
  }

  return (
    <div className="relative w-full sm:w-72">
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        maxLength={100}
        className="pl-9"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          commit(event.target.value.trim());
        }}
      />
    </div>
  );
};
