import type {
  Transfer,
  TransferStatus,
} from "@/routes/Dashboard/transfers/transfersApi";
import StatusBadge from "./status-badge";
import TransferCard from "./transfer-card";

interface TransferColumnProps {
  status: TransferStatus;
  transfers: Transfer[];
  // Defaults to the number of cards. Pass the backend's total if the list is paginated.
  count?: number;
  isLoading?: boolean;
  confirmingId?: string | null;
  onConfirm?: (id: string) => void;
}

export default function TransferColumn({
  status,
  transfers,
  count = transfers.length,
  isLoading = false,
  confirmingId = null,
  onConfirm,
}: TransferColumnProps) {
  return (
    <section className="rounded-2xl bg-[#EEF0EF] p-3">
      <header className="mb-3 flex items-center justify-between px-2">
        <StatusBadge status={status} />
        <span className="text-sm text-[#5F6B65]">{isLoading ? "" : count}</span>
      </header>

      <div className="flex flex-col gap-3">
        {isLoading ? (
          <>
            <div className="h-24 animate-pulse rounded-xl bg-white/70" />
            <div className="h-24 animate-pulse rounded-xl bg-white/70" />
          </>
        ) : transfers.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#8A948F]">
            No transfers here yet.
          </p>
        ) : (
          transfers.map((transfer) => (
            <TransferCard
              key={transfer.id}
              transfer={transfer}
              onConfirm={onConfirm}
              isConfirming={confirmingId === transfer.id}
            />
          ))
        )}
      </div>
    </section>
  );
}
