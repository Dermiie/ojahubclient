import { ArrowRight, Check } from "lucide-react";
import { Link } from "react-router";
import type { Transfer } from "@/routes/Dashboard/transfers/transfersApi";
import { formatItems, formatTransferTime } from "./transfer-utils";

interface TransferCardProps {
  transfer: Transfer;
  onConfirm?: (id: string) => void;
  isConfirming?: boolean;
}

export default function TransferCard({
  transfer,
  onConfirm,
  isConfirming = false,
}: TransferCardProps) {
  const isInTransit = transfer.status === "in_transit";

  return (
    <article
      className={`rounded-xl p-4 ${isInTransit ? "bg-[#F8EFE4]" : "bg-background-main"}`}
    >
      <Link to={`/transfers/${transfer.id}`} className="block">
        <p className="text-b4-medium text-text-tertiary">
          {transfer.code} · {formatTransferTime(transfer.createdAt)}
        </p>

        <p className="mt-2 flex flex-wrap items-center gap-2 text-b2-regular font-semibold text-text-primary">
          <span>{transfer.from}</span>
          <ArrowRight
            size={14}
            aria-hidden="true"
            className="shrink-0 text-[#B7793A]"
          />
          <span className="sr-only">to</span>
          <span>{transfer.to}</span>
        </p>

        <p className="mt-2 text-b3-regular text-text-tertiary">
          {formatItems(transfer.items)}
        </p>
      </Link>

      {isInTransit && onConfirm && (
        <button
          type="button"
          onClick={() => onConfirm(transfer.id)}
          disabled={isConfirming}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-primary-base py-2.5 text-b2-regular font-semibold text-text-inverse hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check size={16} aria-hidden="true" />
          {isConfirming ? "Confirming..." : "Confirm received"}
        </button>
      )}
    </article>
  );
}
