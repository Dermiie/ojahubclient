// The Previous / Next buttons under the products table.
type Props = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

// the look of the two buttons
const buttonStyle =
  "h-[40px] rounded-[60px] border border-border-default bg-background-main px-5 text-[14px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary disabled:cursor-not-allowed disabled:opacity-50";

export default function ProductsPagination({
  page,
  totalPages,
  onPageChange,
}: Props) {
  // nothing to show when everything fits on one page
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={buttonStyle}
      >
        Previous
      </button>

      <span className="text-[14px] leading-[1.3] tracking-[-0.02em] text-text-secondary">
        Page {page} of {totalPages}
      </span>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className={buttonStyle}
      >
        Next
      </button>
    </div>
  );
}
