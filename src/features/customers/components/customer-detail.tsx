import {
  ChevronLeft,
  Phone,
  MessageCircle,
  Pencil,
  Plus,
  Check,
  FileText,
  Trash2,
} from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { formatNaira } from "@/lib/invoices";
import type {
  CustomerHistoryItem,
  CustomerRecord,
  HistoryStatus,
} from "../types/customer";

type CustomerDetailProps = {
  customer: CustomerRecord;
  onBack: () => void;
  onEdit: () => void;

  // FREEDOM: Callback for deleting a customer.
  onDelete: () => void;
};

// Baltimore: Keep the existing status styling while matching Code A's badge design.
function statusStyle(status: HistoryStatus): string {
  switch (status) {
    case "Booked down":
      return "bg-brand-sand text-brand-brown";
    case "Part-paid":
      return "bg-info-light text-info-base";
    case "Paid":
      return "bg-success-light text-success-base";
    case "Cancelled":
      return "bg-[#B42318]/10 text-[#B42318]";
    default:
      return "bg-background-card text-text-secondary";
  }
}

// Baltimore: Status dot colours now match the corresponding status badges.
function statusDot(status: HistoryStatus): string {
  switch (status) {
    case "Booked down":
      return "bg-brand-brown";
    case "Paid":
      return "bg-success-base";
    case "Part-paid":
      return "bg-info-base";
    case "Cancelled":
      return "bg-[#B42318]";
    default:
      return "bg-text-tertiary";
  }
}

// Baltimore: Match Code A's five-column desktop history layout.
const HISTORY_COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.8fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1fr)]";

function HistoryRow({ item }: { item: CustomerHistoryItem }) {
  const isPayment = item.amount < 0;

  return (
    <div
      className={`hidden ${HISTORY_COLUMNS} items-center border-b border-border-subtle last:border-b-0`}
    >
      <div className="px-6 py-3.5 text-b2-medium text-text-secondary">
        {item.item}
      </div>

      <div className="px-6 py-3.5 text-b2-medium text-text-primary">
        {item.details}
      </div>

      <div className="px-5 py-3.5 text-b2-medium text-text-secondary">
        {item.date}
      </div>

      <div className="px-5 py-3.5">
        <span
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-b3-medium ${statusStyle(item.status)}`}
        >
          <span
            className={`size-1.5 rounded-full ${statusDot(item.status)}`}
          />
          {item.status}
        </span>
      </div>

      <div
        className={`px-5 py-3.5 text-right text-b2-medium ${
          isPayment
            ? "font-bold text-success-base"
            : "text-text-secondary"
        }`}
      >
        {isPayment
          ? `−${formatNaira(Math.abs(item.amount))}`
          : formatNaira(item.amount)}
      </div>
    </div>
  );
}

function MobileHistoryItem({ item }: { item: CustomerHistoryItem }) {
  const isPayment = item.amount < 0;

  return (
    // Baltimore: Mobile history now follows Code A's compact horizontal list design.
    <div className="flex items-center gap-3 border-b border-border-subtle py-3.5 last:border-b-0 lg:hidden">
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
          isPayment
            ? "bg-success-light text-success-base"
            : "bg-brand-sand text-brand-brown"
        }`}
      >
        {isPayment ? (
          <Check className="size-5" />
        ) : (
          <FileText className="size-5" />
        )}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-b1-medium font-semibold text-text-primary">
          {item.item}
          {item.details ? ` · ${item.details}` : ""}
        </span>

        <span className="text-b3-regular text-text-secondary">
          {item.date}
          {item.status ? ` · ${item.status.toLowerCase()}` : ""}
        </span>
      </div>

      <span
        className={`shrink-0 text-b1-medium font-bold ${
          isPayment ? "text-success-base" : "text-owing"
        }`}
      >
        {isPayment
          ? `−${formatNaira(Math.abs(item.amount))}`
          : formatNaira(item.amount)}
      </span>
    </div>
  );
}

export default function CustomerDetail({
  customer,
  onBack,
  onEdit,
  onDelete,
}: CustomerDetailProps) {
  const owes = customer.balance > 0;
  const history = customer.history ?? [];

  const since = customer.createdAt
    ? new Date(customer.createdAt).toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
      })
    : "";

  const waNumber = (customer.phone ?? "").replace(/\D/g, "");

  const callHref = customer.phone
    ? `tel:${customer.phone.replace(/\s/g, "")}`
    : undefined;

  // Baltimore: Handle both local and international Nigerian phone formats.
  const internationalWaNumber = waNumber
    ? waNumber.startsWith("234")
      ? waNumber
      : `234${waNumber.replace(/^0/, "")}`
    : "";

  const waHref = internationalWaNumber
    ? `https://wa.me/${internationalWaNumber}`
    : undefined;

  // Baltimore: Send pay link now opens WhatsApp with a prepared balance reminder.
  const sendPayLink = () => {
    if (!waHref) return;

    const message = `Hello ${customer.name}, this is a reminder from my shop: you currently owe ${formatNaira(customer.balance)}. Thank you!`;

    window.open(
      `${waHref}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    // Baltimore: Center the page on phones and tablets; remove the width limit on desktop.
    <div className="mx-auto flex w-full max-w-160 flex-col gap-5 lg:max-w-none lg:gap-6">
      {/* Baltimore: Phone and tablet header — back button on the left, Edit on the right. */}
      <div className="flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to customers"
          className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default text-text-primary transition-colors hover:bg-background-card"
        >
          <ChevronLeft className="size-5" />
        </button>

        <Button
          variant="outline"
          onClick={onEdit}
          className="h-11.5 gap-2 rounded-full border-0 bg-background-card px-5 text-b2-medium text-text-primary hover:bg-background-muted"
        >
          <Pencil className="size-4" />
          Edit
        </Button>
      </div>

      {/* Baltimore: Desktop header — back button, customer label, name and actions. */}
      <div className="hidden items-center justify-between gap-4 lg:flex">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to customers"
            className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default text-text-primary transition-colors hover:bg-background-card"
          >
            <ChevronLeft className="size-5" />
          </button>

          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-b3-regular text-text-secondary">
              Customers
            </span>

            <h1 className="truncate text-[27px] font-bold leading-tight tracking-[-0.02em] text-text-primary">
              {customer.name}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Button
            variant="outline"
            onClick={onEdit}
            className="h-11.5 gap-2 rounded-full px-5 text-b2-medium"
          >
            <Pencil className="size-4" />
            Edit
          </Button>

          <Link
            to="/invoices/new"
            className="inline-flex h-11.5 items-center gap-2 rounded-full bg-primary-base px-5 text-b2-medium text-text-inverse transition-colors hover:bg-primary-hover"
          >
            <Plus className="size-5" />
            New invoice
          </Link>
        </div>
      </div>

      {/* Baltimore: Profile on the left; balance and history on the right on desktop. */}
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(260px,320px)_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Baltimore: Profile card follows Code A's mobile and desktop layouts. */}
        <section className="flex flex-col items-center gap-4 lg:rounded-3xl lg:bg-background-card lg:p-5">
          <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-primary-active text-2xl font-bold text-text-inverse">
            {customer.id.slice(0, 2).toUpperCase()}
          </div>

          <div className="flex min-w-0 max-w-full flex-col items-center gap-1.5 text-center">
            <h2 className="max-w-full wrap-break-word text-h4-bold text-text-primary">
              {customer.name}
            </h2>

            <p className="text-b2-regular text-text-secondary">
              {customer.phone || "No phone"}
              {since ? (
                <>
                  {" · "}
                  <span className="lg:hidden">Customer since</span>
                  <span className="hidden lg:inline">since</span> {since}
                </>
              ) : null}
            </p>

            <span className="mt-1 inline-flex rounded-full bg-primary-subtle px-3 py-1 text-b3-medium text-primary-base">
              {customer.priceProfile} prices
            </span>
          </div>

          {/* Baltimore: Three square action tiles on mobile; two horizontal pills on desktop. */}
          <div className="grid w-full grid-cols-3 gap-2 lg:grid-cols-2 lg:gap-3">
            <a
              href={callHref}
              className={`flex h-19.5 flex-col items-center justify-center gap-1.5 rounded-2xl bg-background-card text-b2-medium text-text-primary transition-colors hover:bg-background-muted lg:h-11.5 lg:flex-row lg:gap-2 lg:rounded-full lg:bg-background-main ${
                callHref ? "" : "pointer-events-none opacity-50"
              }`}
            >
              <Phone className="size-5 lg:size-4" />
              Call
            </a>

            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className={`flex h-19.5 flex-col items-center justify-center gap-1.5 rounded-2xl bg-background-card text-b2-medium text-text-primary transition-colors hover:bg-background-muted lg:h-11.5 lg:flex-row lg:gap-2 lg:rounded-full lg:bg-background-main ${
                waHref ? "" : "pointer-events-none opacity-50"
              }`}
            >
              <MessageCircle className="size-5 lg:size-4" />
              WhatsApp
            </a>

            {/* Baltimore: New invoice remains available inside the mobile profile section. */}
            <Link
              to="/invoices/new"
              className="flex h-19.5 flex-col items-center justify-center gap-1.5 rounded-2xl bg-primary-base text-b2-medium text-text-inverse transition-colors hover:bg-primary-hover lg:hidden"
            >
              <Plus className="size-5" />
              New invoice
            </Link>
          </div>

          {/* Baltimore: Yearly statistics are displayed on desktop only, as in Code A. */}
          <dl className="hidden w-full grid-cols-2 gap-4 px-1 pt-1 lg:grid">
            <div className="flex flex-col gap-1">
              <dt className="text-b3-regular text-text-secondary">
                Bought this year
              </dt>

              <dd className="text-b1-medium font-semibold text-text-primary">
                {formatNaira(customer.boughtThisYear ?? 0)}
              </dd>
            </div>

            <div className="flex flex-col gap-1">
              <dt className="text-b3-regular text-text-secondary">
                Invoices
              </dt>

              <dd className="text-b1-medium font-semibold text-text-primary">
                {customer.invoiceCount ?? 0}
              </dd>
            </div>
          </dl>
        </section>

        {/* Baltimore: Right column contains the balance card and customer history. */}
        <div className="flex min-w-0 flex-col gap-5 lg:gap-6">
          {/* Baltimore: Outstanding balance card. */}
          {owes ? (
            <section className="relative flex flex-col gap-5 overflow-hidden rounded-3xl bg-brand-brown p-5 text-text-inverse lg:flex-row lg:items-end lg:justify-between lg:px-6 lg:py-6">
              {/* Baltimore: Decorative rings give the balance card Code A's layered look. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-10 size-40 rounded-full border border-white/20"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-4 size-27.5 rounded-full border border-white/20"
              />

              <div className="relative flex flex-col gap-1.5">
                <p className="text-b1-medium text-text-inverse/75">
                  Owes you
                </p>

                <p className="text-m-h1-bold lg:text-h2-bold">
                  {formatNaira(customer.balance)}
                </p>

                <p className="text-b2-regular text-text-inverse/75">
                  From open invoices
                </p>
              </div>

              <div className="relative flex gap-2.5 lg:shrink-0">
                <Link
                  to="/invoices"
                  className="flex h-11.5 flex-1 items-center justify-center rounded-full border border-text-inverse/50 px-5 text-b2-medium text-text-inverse transition-colors hover:bg-text-inverse/10 lg:flex-none"
                >
                  Record payment
                </Link>

                <button
                  type="button"
                  onClick={sendPayLink}
                  disabled={!waHref}
                  className="h-11.5 flex-1 rounded-full bg-background-main px-5 text-b2-medium font-bold text-text-primary transition-colors hover:bg-primary-subtle disabled:cursor-not-allowed disabled:opacity-50 lg:flex-none"
                >
                  Send pay link
                </button>
              </div>
            </section>
          ) : (
            // Baltimore: When the customer owes nothing, show Code A's green All clear state.
            <section className="flex items-center gap-4 rounded-3xl bg-primary-subtle p-5 lg:px-6 lg:py-7">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-success-light text-success-base">
                <Check className="size-6" />
              </span>

              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-h5-semibold text-text-primary lg:text-h4-semibold">
                  All clear
                </p>

                <p className="text-b2-regular text-text-secondary">
                  {customer.name} does not owe you anything.
                </p>
              </div>
            </section>
          )}

          {/* Baltimore: History section — desktop table and mobile list. */}
          <section className="flex flex-col gap-3 lg:gap-0 lg:overflow-hidden lg:rounded-3xl lg:border lg:border-background-muted">
            <div className="flex h-14.75 items-center border-b border-border-subtle lg:px-6 lg:pb-3.5 lg:pt-5.5">
              <h2 className="text-h5-bold text-text-primary lg:text-b1-medium lg:font-semibold">
                History
              </h2>
            </div>

            {/* Baltimore: Desktop history column titles. */}
            <div
              className={`hidden ${HISTORY_COLUMNS} h-12 border-b border-border-subtle lg:grid`}
            >
              {["Item", "Details", "Date", "Status"].map((title) => (
                <div
                  key={title}
                  className="px-6 py-2.5 text-b3-regular text-text-secondary"
                >
                  {title}
                </div>
              ))}

              <div className="px-5 py-2.5 text-right text-b3-regular text-text-secondary">
                Amount
              </div>
            </div>

            {history.length === 0 ? (
              // Baltimore: Empty history state now matches Code A.
              <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border-default px-6 py-10 text-center lg:rounded-none lg:border-0">
                <span className="flex size-12 items-center justify-center rounded-full bg-background-card text-icon-grey">
                  <FileText className="size-5" />
                </span>

                <p className="text-b1-medium font-semibold text-text-primary">
                  No history yet
                </p>

                <p className="max-w-70 text-b2-regular text-text-secondary">
                  Invoices and payments will show up here after the first sale.
                </p>
              </div>
            ) : (
              <div className="flex flex-col">
                {history.map((item) => (
                  <div key={item.id}>
                    <MobileHistoryItem item={item} />
                    <HistoryRow item={item} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* FREEDOM: Delete customer action at the bottom-right of the details page. */}
      <div className="flex justify-end border-t border-border-subtle pt-4">
        <AlertDialog>
          <AlertDialogTrigger className=" flex items-center gap-2 rounded-full border border-[#B42318] py-3 px-4 text-b1-medium text-[#B42318] hover:bg-[#FDECEC] hover:text-red-700">
            <Trash2 className="size-4" />
            Delete customer
          </AlertDialogTrigger>

          {/* FREEDOM: Shadcn confirmation modal for the destructive action. */}
          <AlertDialogContent className="max-w-106.25 rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>
                Are you sure you want to delete {customer.name}?
              </AlertDialogTitle>

              <AlertDialogDescription>
                This deletes the customer's history permanently.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">
                Cancel
              </AlertDialogCancel>

              {/* FREEDOM: Only confirm triggers the parent's deletion callback. */}
              <AlertDialogAction
                onClick={onDelete}
                className="rounded-full bg-red-600 text-white hover:bg-red-700"
              >
                Delete customer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}