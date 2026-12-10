import { Search } from "lucide-react";
import type { CustomerFilter, CustomerRecord } from "../types/customer";
import { cn } from "@/lib/utils";

// Search input
type CustomersSearchProps = {
  search: string;
  onSearchChange: (value: string) => void;
  className?: string;
};

export function CustomersSearch({
  search,
  onSearchChange,
  className = "",
}: CustomersSearchProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-[14px] bg-background-card px-3.5 transition-shadow focus-within:ring focus-within:ring-primary-base/30 h-11.5",
        className,
      )}
    >
      <Search className="size-4.5 shrink-0 text-icon-grey" strokeWidth={2} />
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search name or phone"
        className="min-w-0 flex-1 text-[16px] tracking-[-2%] font-normal text-text-primary outline-none placeholder:text-text-tertiary"
      />
    </div>
  );
}

// Filter chips
type CustomersFilterChipsProps = {
  filter: CustomerFilter;
  onFilterChange: (value: CustomerFilter) => void;
  customers: CustomerRecord[];
};

export function CustomersFilterChips({
  filter,
  onFilterChange,
  customers,
}: CustomersFilterChipsProps) {
  const allCount = customers.length;
  const owingCount = customers.filter((c) => c.balance > 0).length;

  const chips: { id: CustomerFilter; label: string }[] = [
    { id: "all", label: `All · ${allCount}` },
    { id: "owing", label: `Owing · ${owingCount}` },
    { id: "bulk-importer", label: "Bulk importer" },
    { id: "semi-wholesale", label: "Semi-wholesale" },
    { id: "retail", label: "Retail" },
  ];

  return (
    <div className="flex items-center gap-2.75 overflow-x-auto pb-0.5 scrollbar-none [&::-webkit-scrollbar]:hidden">
      {chips.map((chip) => {
        const active = filter === chip.id;
        return (
          <button
            key={chip.id}
            type="button"
            onClick={() => onFilterChange(chip.id)}
            className={`h-11.5 border shrink-0 rounded-[14px] px-4 text-sm font-semibold tracking-[-2%] transition-colors ${
              active
                ? "border-primary-base bg-primary-base text-text-inverse"
                : "border-border-default bg-background-main text-text-primary  hover:bg-background-card/70"
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
