import { ChevronRight, Download, Link2, MessageCircle, MessageSquare, X } from "lucide-react";
import { useEffect, useState } from "react";

import type { Payment } from "@/api/payments/paymentsApi";

import { formatMoney } from "./shared";

interface Props {
  payment: Payment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ShareReceiptModal = ({ payment, open, onOpenChange }: Props) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  const shortLink = `ojahub.com/r/${payment.receiptCode}`;
  const message =
    `Hi ${payment.customerName}, we received your payment of ${formatMoney(payment.amount)} ` +
    `for ${payment.invoiceNumber}. Receipt: https://${shortLink}`;

  const phone = (payment.customerPhone ?? "").replace(/\D/g, "");

  const shareWhatsApp = () =>
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener");

  const shareSms = () => {
    window.location.href = `sms:${payment.customerPhone ?? ""}?body=${encodeURIComponent(message)}`;
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${shortLink}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  // Placeholder until receipts are generated server-side.
  const downloadPdf = () => window.print();

  const rows = [
    {
      title: "Send on Whatsapp",
      sub: "To the customer's number",
      icon: <MessageCircle className="size-4" />,
      tile: "bg-success-light text-success-base",
      onClick: shareWhatsApp,
    },
    {
      title: "Send by SMS",
      sub: "Works without data",
      icon: <MessageSquare className="size-4" />,
      tile: "bg-background-card text-icon-grey",
      onClick: shareSms,
    },
    {
      title: "Copy link",
      sub: copied ? "Link copied!" : shortLink,
      icon: <Link2 className="size-4" />,
      tile: "bg-background-card text-icon-grey",
      onClick: copyLink,
    },
    {
      title: "Download PDF",
      sub: "Save or print the receipt",
      icon: <Download className="size-4" />,
      tile: "bg-[#f8f0e7] text-[#a8743f]",
      onClick: downloadPdf,
    },
  ];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/50" onClick={() => onOpenChange(false)} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-receipt-title"
        className="relative w-full rounded-t-2xl bg-background-main p-5 shadow-xl sm:max-w-md sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="share-receipt-title" className="text-h5-semibold text-text-primary">
              Share receipt
            </h2>
            <p className="mt-1 text-b3-regular text-text-secondary">
              {formatMoney(payment.amount)} from {payment.customerName}. {payment.invoiceNumber}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background-card text-text-primary hover:bg-background-muted"
          >
            <X className="size-4" />
          </button>
        </div>

        <ul className="mt-4 divide-y divide-border-subtle">
          {rows.map((r) => (
            <li key={r.title}>
              <button
                type="button"
                onClick={r.onClick}
                className="flex w-full items-center gap-3 py-3 text-left"
              >
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${r.tile}`}>
                  {r.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-b2-medium text-text-primary">{r.title}</span>
                  <span className="block truncate text-b3-regular text-text-secondary">{r.sub}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-text-tertiary" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ShareReceiptModal;
