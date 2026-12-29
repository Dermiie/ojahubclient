import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

const pageNumbers = (page: number, totalPages: number): (number | "gap-start" | "gap-end")[] => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const wanted = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const result: (number | "gap-start" | "gap-end")[] = [];
  wanted.forEach((p, i) => {
    if (i > 0 && p - wanted[i - 1] > 1) result.push(i === 1 ? "gap-start" : "gap-end");
    result.push(p);
  });
  return result;
};

const Pagination = ({ page, totalPages, total, limit, onPageChange }: Props) => {
  if (totalPages <= 1) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const arrow =
    "flex size-8 items-center justify-center rounded-lg border border-border-default bg-background-main text-text-primary hover:bg-background-card disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-1">
      <p className="text-b3-regular text-text-secondary">
        <span className="hidden sm:inline">
          Showing {from}–{to} of {total}
        </span>
        <span className="sm:hidden">
          Page {page} of {totalPages}
        </span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={arrow}
        >
          <ChevronLeft className="size-4" />
        </button>

        <div className="hidden items-center gap-1.5 sm:flex">
          {pageNumbers(page, totalPages).map((p) =>
            typeof p === "string" ? (
              <span key={p} className="px-1 text-b3-regular text-text-tertiary">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                aria-current={p === page ? "page" : undefined}
                onClick={() => onPageChange(p)}
                className={`size-8 rounded-lg text-b3-medium ${
                  p === page
                    ? "bg-primary-base text-text-inverse"
                    : "border border-border-default bg-background-main text-text-primary hover:bg-background-card"
                }`}
              >
                {p}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={arrow}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
