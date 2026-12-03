import { ArrowRight } from "lucide-react";
import type {
  Transfer,
  TransferStatus,
} from "@/routes/Dashboard/transfers/transfersApi";
import { formatLongTime } from "./transfer-utils";

const STYLES: Record<
  TransferStatus,
  { box: string; pill: string; label: string; pillText: string }
> = {
  pending: {
    box: "bg-[#14452F] text-text-inverse",
    pill: "bg-white/25 text-text-inverse",
    label: "text-white/70",
    pillText: "Pending · not sent yet",
  },
  in_transit: {
    box: "bg-[#8A5A2B] text-text-inverse",
    pill: "bg-[#F8EFE4] text-[#8A5A2B]",
    label: "text-white/70",
    pillText: "In transit",
  },
  received: {
    box: "bg-primary-subtle text-text-primary",
    pill: "bg-background-main text-primary-base",
    label: "text-icon-grey",
    pillText: "Received · all arrived",
  },
};

interface TransferBannerProps {
  transfer: Transfer;
}

export default function TransferBanner({ transfer }: TransferBannerProps) {
  const style = STYLES[transfer.status];
  const isInTransit = transfer.status === "in_transit";

  const arrivedTotal = transfer.items.reduce(
    (sum, item) => sum + (item.arrivedQuantity ?? item.quantity),
    0,
  );
  const allArrived = transfer.items.every(
    (item) => (item.arrivedQuantity ?? item.quantity) === item.quantity,
  );

  let pillText = style.pillText;
  if (transfer.status === "received" && !allArrived) {
    pillText = "Received · different amount";
  }

  let note: string | null = null;
  if (transfer.status === "pending") {
    note = `Nothing has left ${transfer.from} yet. Stock is only removed when you mark it as sent.`;
  } else if (transfer.status === "received" && transfer.receivedAt) {
    note = `${arrivedTotal} items added to ${transfer.to} ${formatLongTime(transfer.receivedAt)}.`;
  }

  return (
    <section
      className={`relative isolate overflow-hidden rounded-2xl p-5 ${style.box} ${
        isInTransit ? "md:flex md:items-center md:gap-6 md:py-4" : ""
      }`}
    >
      {/* Faint circles on the right edge, as in the design (not on the desktop Pending banner) */}
      {[112, 160, 208].map((size) => (
        <span
          key={size}
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -z-10 -translate-y-1/2 rounded-full border border-current opacity-10 ${
            transfer.status === "pending" ? "md:hidden" : ""
          }`}
          style={{ width: size, height: size, right: -size / 2 }}
        />
      ))}

      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-b3-regular font-semibold ${style.pill} ${
          isInTransit ? "md:order-last md:ml-auto" : ""
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
        {pillText}
      </span>

      <div
        className={`mt-4 flex items-center gap-3 ${
          isInTransit ? "md:mt-0 md:flex-1" : ""
        }`}
      >
        <div>
          <p className={`text-b3-regular ${style.label}`}>From</p>
          <p className="mt-1 text-b1-medium font-semibold md:text-h5-medium">
            {transfer.from}
          </p>
        </div>

        <div className="flex min-w-8 flex-1 items-center opacity-80">
          <span className="h-px flex-1 border-t border-dashed border-current" />
          <ArrowRight size={14} aria-hidden="true" />
        </div>

        <div className="text-right">
          <p className={`text-b3-regular ${style.label}`}>To</p>
          <p className="mt-1 text-b1-medium font-semibold md:text-h5-medium">
            {transfer.to}
          </p>
        </div>
      </div>

      {note && <p className={`mt-4 text-b3-regular ${style.label}`}>{note}</p>}
    </section>
  );
}
