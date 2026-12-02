import type { TransferStatus } from "@/routes/Dashboard/transfers/transfersApi";

const STATUS_STYLES: Record<
  TransferStatus,
  { label: string; badge: string; dot: string }
> = {
  pending: {
    label: "Pending",
    badge: "text-[#5F6B65]",
    dot: "bg-[#8A948F]",
  },
  in_transit: {
    label: "in transit",
    badge: "bg-[#8A5A2B] px-2.5 py-1 text-white",
    dot: "bg-white",
  },
  received: {
    label: "Received",
    badge: "bg-[#D6EEDF] px-2.5 py-1 text-[#258B55]",
    dot: "bg-[#258B55]",
  },
};

interface StatusBadgeProps {
  status: TransferStatus;
  // Extra classes, e.g. to give the "Pending" badge a grey pill on mobile
  className?: string;
}

export default function StatusBadge({
  status,
  className = "",
}: StatusBadgeProps) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full text-xs font-medium ${style.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
