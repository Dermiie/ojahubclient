import { Landmark, Plus } from "lucide-react";
import { useNavigate } from "react-router";

const Illustration = () => (
  <div className="relative h-28 w-40">
    <div className="absolute top-3 left-0 h-20 w-28 -rotate-6 rounded-2xl bg-primary-subtle" />
    <div className="absolute top-0 left-6 h-20 w-28 rounded-2xl border border-border-subtle bg-background-main p-3 shadow-sm">
      <div className="h-2 w-14 rounded-full bg-background-muted" />
      <div className="mt-2 h-2 w-20 rounded-full bg-background-card" />
      <div className="mt-2 h-2 w-16 rounded-full bg-background-card" />
    </div>
    <div className="absolute right-3 bottom-0 flex size-12 items-center justify-center rounded-full bg-primary-base text-white ring-4 ring-background-main">
      <Landmark className="size-5" />
    </div>
  </div>
);

const EmptyState = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center md:min-h-[460px] md:justify-center md:rounded-2xl md:border md:border-border-subtle">
      <Illustration />
      <h2 className="mt-6 text-h5-semibold text-text-primary">No payments yet</h2>
      <p className="mt-2 max-w-sm text-b3-regular text-text-secondary">
        When a customer pays an invoice, or you record cash, it shows here. Transfers are confirmed for you.
      </p>
      <button
        type="button"
        onClick={() => navigate("/invoices/new")}
        className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-primary-base px-4 text-b3-medium text-text-inverse hover:bg-primary-hover"
      >
        <Plus className="size-3.5" />
        Create invoice
      </button>
    </div>
  );
};

export default EmptyState;
