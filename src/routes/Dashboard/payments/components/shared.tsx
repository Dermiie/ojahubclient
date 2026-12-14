import { ArrowLeftRight, Banknote, CreditCard } from "lucide-react";

import type { PaymentMethod, PaymentStatus } from "@/api/payments/paymentsApi";

export const formatMoney = (n: number): string => `₦${n.toLocaleString("en-NG")}`;

export const formatCompact = (n: number): string => {
  if (n < 1000) return `₦${n}`;
  const k = Math.round((n / 1000) * 10) / 10;
  return `₦${k}k`;
};

export const formatTime = (iso: string): string =>
  new Date(iso)
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    .replace(/\s?(AM|PM)/i, (m) => m.trim().toLowerCase());

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const dayLabel = (iso: string): string => {
  const d = new Date(iso);
  const now = new Date();
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return formatDate(iso);
};

export const receivedLabel = (iso: string): string => `${dayLabel(iso)}, ${formatTime(iso)}`;

export const MethodIcon = ({ method, className }: { method: PaymentMethod; className?: string }) => {
  const Icon = method === "Transfer" ? ArrowLeftRight : method === "Cash" ? Banknote : CreditCard;
  return <Icon className={className ?? "size-3.5"} />;
};

export const MethodLabel = ({ method }: { method: PaymentMethod }) => (
  <span className="inline-flex items-center gap-1.5 text-b3-regular text-text-secondary">
    <MethodIcon method={method} />
    {method}
  </span>
);

export const StatusPill = ({ status }: { status: PaymentStatus }) => {
  const verified = status === "Verified";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-b4-medium ${
        verified ? "bg-success-light text-success-base" : "bg-[#f8f0e7] text-[#a8743f]"
      }`}
    >
      <span className={`size-1.5 rounded-full ${verified ? "bg-success-base" : "bg-secondary-base"}`} />
      {status}
    </span>
  );
};

export const Avatar = ({ initials }: { initials: string }) => (
  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-b3-medium text-primary-base">
    {initials}
  </span>
);

export const Rings = () => (
  <svg
    aria-hidden
    viewBox="0 0 200 200"
    className="pointer-events-none absolute -top-10 -right-10 size-64 text-white/10"
    fill="none"
    stroke="currentColor"
  >
    {[40, 65, 90, 115].map((r) => (
      <circle key={r} cx="100" cy="100" r={r} />
    ))}
  </svg>
);
