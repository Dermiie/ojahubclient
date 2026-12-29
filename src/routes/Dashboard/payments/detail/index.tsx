import { Check, ChevronLeft, ChevronRight, Share2, ShieldCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";

import { usePayment, type Payment } from "@/api/payments/paymentsApi";
import { getInvoicePath } from "@/lib/invoices";

import ShareReceiptModal from "../components/ShareReceiptModal";
import { Avatar, Rings, formatMoney, receivedLabel } from "../components/shared";

const Row = ({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) => (
  <div className="flex items-start justify-between gap-4 border-b border-border-subtle py-3.5 last:border-b-0">
    <dt className="text-b3-regular text-text-secondary">{label}</dt>
    <dd className="text-right">
      <span className="block text-b3-medium text-text-primary">{value}</span>
      {sub && <span className="block text-b4-medium text-text-tertiary">{sub}</span>}
    </dd>
  </div>
);

const Details = ({ payment }: { payment: Payment }) => (
  <dl className="rounded-2xl border border-border-subtle bg-background-main px-4 pt-3 pb-1">
    <h2 className="pb-1 text-b3-medium text-text-primary">Details</h2>
    <Row label="From" value={payment.fromName} sub={payment.fromSub} />
    {payment.paidInto && (
      <Row label="Paid into" value={payment.paidInto} sub={payment.paidIntoNote} />
    )}
    <Row label="Received" value={receivedLabel(payment.paidAt)} />
    <Row label="Reference" value={payment.reference} />
    {payment.settlementAccount && (
      <Row label="Goes to your account" value={payment.settlementAccount} />
    )}
  </dl>
);

const InvoiceLink = ({ payment }: { payment: Payment }) => (
  <Link
    to={getInvoicePath(payment.invoiceNumber)}
    className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-background-main p-3 hover:bg-background-card/60"
  >
    <Avatar initials={payment.customerInitials} />
    <span className="min-w-0 flex-1">
      <span className="block text-b3-medium text-text-primary">
        {payment.invoiceNumber} . {payment.customerName}
      </span>
      <span className="block truncate text-b4-medium text-text-secondary">{payment.invoiceNote}</span>
    </span>
    <ChevronRight className="size-4 shrink-0 text-text-tertiary" />
  </Link>
);

const bannerCopy = (p: Payment) =>
  p.status === "Verified"
    ? { pill: "Verified by OjaHub", text: "Confirmed directly from the bank. No alert needed." }
    : { pill: "Recorded", text: "Recorded by you or paid by card. Not bank-verified." };

const index = ({ id, onBack }: { id: string; onBack: () => void }) => {
  const { data: payment, isLoading, isError } = usePayment(id);
  const [shareOpen, setShareOpen] = useState(false);

  if (isLoading) {
    return <p className="py-16 text-center text-b2-regular text-text-secondary">Loading payment…</p>;
  }

  if (isError || !payment) {
    return (
      <div className="py-16 text-center">
        <p className="text-b2-regular text-text-secondary">We couldn't find that payment.</p>
        <button type="button" onClick={onBack} className="mt-2 text-b2-medium text-primary-base underline">
          Back to payments
        </button>
      </div>
    );
  }

  const banner = bannerCopy(payment);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 md:hidden">
        <button type="button" aria-label="Back" onClick={onBack}>
          <ChevronLeft className="size-5 text-text-primary" />
        </button>
        <h1 className="text-b1-medium text-text-primary">Payment</h1>
      </div>

      <div className="hidden items-center justify-between md:flex">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Back to payments"
            onClick={onBack}
            className="flex size-8 items-center justify-center rounded-full border border-border-default hover:bg-background-card"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div>
            <p className="text-b4-medium text-text-secondary">Payments</p>
            <h1 className="text-h5-semibold text-text-primary">Payments from {payment.customerName}</h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-border-default bg-background-main px-4 text-b3-medium text-text-primary hover:bg-background-card"
        >
          <Share2 className="size-4 text-icon-grey" />
          Share receipt
        </button>
      </div>

      <div className="hidden gap-4 md:grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative flex min-h-80 flex-col justify-center overflow-hidden rounded-2xl bg-[#16472b] p-8 text-white">
          <Rings />
          <span className="relative flex size-12 items-center justify-center rounded-full bg-white/90 text-[#16472b]">
            <ShieldCheck className="size-5" />
          </span>
          <p className="relative mt-4 text-h3-bold">+{formatMoney(payment.amount)}</p>
          <span className="relative mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-base/80 px-3 py-1 text-b3-medium">
            <Check className="size-3.5" />
            {banner.pill}
          </span>
          <p className="relative mt-3 text-b3-regular text-text-secondary-inverse">{banner.text}</p>
        </div>
        <div className="space-y-3">
          <Details payment={payment} />
          <InvoiceLink payment={payment} />
        </div>
      </div>

      <div className="space-y-4 md:hidden">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary-subtle text-primary-base">
            <ShieldCheck className="size-5" />
          </span>
          <p className="mt-3 text-m-h1-bold text-text-primary">+{formatMoney(payment.amount)}</p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary-subtle px-3 py-1 text-b3-medium text-primary-base">
            <Check className="size-3.5" />
            {banner.pill}
          </span>
          <p className="mt-2 text-b3-regular text-text-secondary">{banner.text}</p>
        </div>
        <Details payment={payment} />
        <InvoiceLink payment={payment} />
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="h-10 w-full rounded-full border border-border-default bg-background-main text-b3-medium text-text-primary hover:bg-background-card"
        >
          Share receipt
        </button>
      </div>

      <ShareReceiptModal payment={payment} open={shareOpen} onOpenChange={setShareOpen} />
    </div>
  );
};

export default index;
