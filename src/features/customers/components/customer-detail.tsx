import { ChevronLeft, Phone, MessageCircle, Pencil, Plus, Trash2, Check, FileText } from "lucide-react";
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
  PriceProfile,
} from "../types/customer";

// Baltimore – helpers that match Code A’s phone & date presentation
function toLocalPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("234") ? `0${digits.slice(3)}` : digits;
}

function getInitials(name: string) {
  const words = name.split(/\s+/).filter((word) => /[a-z0-9]/i.test(word));
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 2)
    .map((word) => word.replace(/[^a-z0-9]/gi, "")[0])
    .join("")
    .toUpperCase();
}

type CustomerDetailProps = {
  customer: CustomerRecord;
  onBack: () => void;
  onEdit: () => void;
  // FREEDOM: Callback for deleting a customer.
  onDelete: () => void;
};

// Baltimore – status colours aligned with Code A
function statusStyle(status: HistoryStatus): string {
  switch (status) {
    case "Booked down":
      return "bg-[#f8ecdf] text-[#8a5a33]"; // brand-sand / brand-brown
    case "Part-paid":
      return "bg-[#dbeafe] text-[#2563eb]";
    case "Paid":
      return "bg-[#e8f6ec] text-success-base";
    case "Cancelled":
      return "bg-[#FDECEC] text-[#B42318]";
    default:
      return "bg-background-card text-text-secondary";
  }
}

function statusDot(status: HistoryStatus): string {
  switch (status) {
    case "Booked down":
      return "bg-[#8a5a33]";
    case "Part-paid":
      return "bg-[#2563eb]";
    case "Paid":
      return "bg-success-base";
    case "Cancelled":
      return "bg-[#B42318]";
    default:
      return "bg-text-tertiary";
  }
}

// Baltimore – price-profile chip tones (Code A)
const CHIP_TONES: Record<PriceProfile, string> = {
  Retail: "bg-[#f8ecdf] text-[#8a5a33]",
  "Semi-wholesale": "bg-[#e7f3ec] text-primary-active",
  "Bulk importer": "bg-[#e7f3ec] text-primary-active",
};

// Baltimore – desktop history column grid (matches Code A proportions)
const HISTORY_COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.8fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1fr)]";

function HistoryRow({ item }: { item: CustomerHistoryItem }) {
  const isPayment = item.amount < 0;

  return (
    <li className="border-b border-border-subtle last:border-b-0">
      {/* Baltimore – desktop table row */}
      <div className={`hidden ${HISTORY_COLUMNS} items-center`}>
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
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(item.status)}`}
          >
            <span className={`size-1.5 rounded-full ${statusDot(item.status)}`} />
            {item.status}
          </span>
        </div>
        <div
          className={`px-5 py-3.5 text-right text-b2-medium ${
            isPayment ? "font-bold text-success-base" : "text-text-secondary"
          }`}
        >
          {isPayment
            ? `−${formatNaira(Math.abs(item.amount))}`
            : formatNaira(item.amount)}
        </div>
      </div>
    </li>
  );
}

function MobileHistoryItem({ item }: { item: CustomerHistoryItem }) {
  const isPayment = item.amount < 0;

  return (
    <div className="flex items-center gap-3 border-b border-border-subtle py-3.5 last:border-b-0">
      {/* Baltimore – icon tile matching Code A */}
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
          isPayment
            ? "bg-success-light text-success-base"
            : "bg-[#f8ecdf] text-secondary-active"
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
          {isPayment
            ? `Payment · ${item.details}`
            : `${item.item}${item.details ? ` · ${item.details}` : ""}`}
        </span>
        <span className="text-b3-regular text-text-secondary">
          {item.date} · {item.status.toLowerCase()}
        </span>
      </div>

      <span
        className={`shrink-0 text-b1-medium font-bold ${
          isPayment ? "text-success-base" : "text-text-primary"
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
  const waHref = waNumber
    ? `https://wa.me/${waNumber}`
    : undefined;

  // Baltimore – action button base style from Code A
  const ACTION =
    "flex h-[78px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-background-card text-b2-medium text-text-primary transition-colors hover:bg-background-muted lg:h-11.5 lg:flex-row lg:gap-2 lg:rounded-full lg:bg-white lg:hover:bg-primary-subtle";

  return (
    // Baltimore – outer container matches Code A max-width + gap behaviour
    <div className="mx-auto flex w-full max-w-160 flex-col gap-5 lg:max-w-none lg:gap-6">
      {/* Baltimore – mobile / tablet header (back + Edit pill) */}
      <div className="flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to customers"
          className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default text-text-primary transition-colors hover:bg-background-card"
        >
          <ChevronLeft className="size-5" />
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-11.5 items-center gap-2 rounded-full bg-background-card px-5 text-b2-medium text-text-primary transition-colors hover:bg-background-muted"
        >
          <Pencil className="size-4" />
          Edit
        </button>
      </div>

      {/* Baltimore – desktop header (eyebrow + title + actions) */}
      <div className="hidden flex-wrap items-center justify-between gap-4 lg:flex">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to customers"
            className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default text-text-primary transition-colors hover:bg-background-card"
          >
            <ChevronLeft className="size-5" />
          </button>
          <div className="flex min-w-0 flex-col gap-[4.838px]">
            <span className="text-[11.289px] text-text-secondary">Customers</span>
            <h1 className="truncate text-[27.416px] font-bold leading-[32.254px] tracking-[-0.8064px] text-text-primary">
              {customer.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={onEdit}
            className="h-11.5 gap-2 rounded-full px-5 text-b2-medium"
          >
            <Pencil className="size-4" />
            Edit
          </Button>
          <Link to="/invoices/new">
            <Button className="h-11.5 gap-2 rounded-full bg-primary-base px-5 text-b2-medium text-text-inverse hover:bg-primary-hover">
              <Plus className="size-5" />
              New invoice
            </Button>
          </Link>
        </div>
      </div>

      {/* Baltimore – two-column body layout */}
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(260px,320px)_minmax(0,1fr)] lg:items-start lg:gap-6">
        {/* Baltimore – profile card (centered on mobile, card on desktop) */}
        <section className="flex flex-col items-center gap-4 lg:rounded-3xl lg:bg-background-card lg:p-5">
          {/* Baltimore – large initials avatar */}
          <span
            aria-hidden="true"
            className="flex size-24 shrink-0 items-center justify-center rounded-[28px] bg-[#2f5c3e] text-[34px] font-semibold leading-none tracking-[-0.02em] text-text-inverse lg:size-30 lg:rounded-[32px] lg:text-[42px]"
          >
            {getInitials(customer.name)}
          </span>

          <div className="flex min-w-0 max-w-full flex-col items-center gap-1.5 text-center">
            <h2 className="max-w-full wrap-break-word text-h4-bold text-text-primary">
              {customer.name}
            </h2>
            <p className="text-b2-regular text-text-secondary">
              {customer.phone ? toLocalPhone(customer.phone) : "No phone"}
              {since ? (
                <>
                  {" · "}
                  <span className="lg:hidden">Customer since</span>
                  <span className="hidden lg:inline">since</span> {since}
                </>
              ) : null}
            </p>
            <span
              className={`mt-1 inline-flex rounded-full px-3 py-1 text-b3-medium ${CHIP_TONES[customer.priceProfile]}`}
            >
              {customer.priceProfile} prices
            </span>
          </div>

          {/* Baltimore – action tiles (3-col mobile, 2-col desktop) */}
          <div className="grid w-full grid-cols-3 gap-2 lg:grid-cols-2 lg:gap-3">
            <a
              href={callHref}
              className={`${ACTION} ${!callHref ? "pointer-events-none opacity-50" : ""}`}
            >
              <Phone className="size-5 lg:size-4" />
              Call
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className={`${ACTION} ${!waHref ? "pointer-events-none opacity-50" : ""}`}
            >
              <MessageCircle className="size-5 lg:size-4" />
              WhatsApp
            </a>
            {/* Baltimore – New invoice only on mobile/tablet */}
            <Link
              to="/invoices/new"
              className="flex h-19.5 flex-col items-center justify-center gap-1.5 rounded-2xl bg-primary-base text-b2-medium text-text-inverse transition-colors hover:bg-primary-hover lg:hidden"
            >
              <Plus className="size-5" />
              New invoice
            </Link>
          </div>

          {/* Baltimore – yearly stats (desktop only) */}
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
              <dt className="text-b3-regular text-text-secondary">Invoices</dt>
              <dd className="text-b1-medium font-semibold text-text-primary">
                {customer.invoiceCount ?? 0}
              </dd>
            </div>
          </dl>
        </section>

        {/* right column */}
        <div className="flex min-w-0 flex-col gap-5 lg:gap-6">
          {/* Baltimore – balance card (owes vs all-clear) */}
          {owes ? (
            <section className="relative flex flex-col gap-5 overflow-hidden rounded-3xl bg-secondary-active p-5 text-text-inverse lg:flex-row lg:items-end lg:justify-between lg:px-6 lg:py-6">
              {/* Baltimore – CardRings SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 136 134"
                fill="none"
                className="pointer-events-none absolute right-0 top-0 h-33.5 w-34 max-w-none text-white/15"
              >
                <circle
                  cx="113.691"
                  cy="20.67"
                  r="42.4"
                  stroke="currentColor"
                  strokeWidth="1.55"
                />
                <circle
                  cx="113.691"
                  cy="20.67"
                  r="74.4"
                  stroke="currentColor"
                  strokeWidth="1.55"
                />
                <circle
                  cx="113.691"
                  cy="20.67"
                  r="106.4"
                  stroke="currentColor"
                  strokeWidth="1.55"
                />
              </svg>

              <div className="relative flex flex-col gap-1.5">
                <p className="text-b1-medium text-text-inverse/75">Owes you</p>
                <p className="text-m-h1-bold lg:text-h2-bold">
                  {formatNaira(customer.balance)}
                </p>
                <p className="text-b2-regular text-text-inverse/75">
                  From open invoices
                </p>
              </div>

              <div className="relative flex gap-2.5 lg:shrink-0">
                <Link to="/invoices" className="flex-1 lg:flex-none">
                  <button
                    type="button"
                    className="h-11.5 w-full rounded-full border border-text-inverse/50 px-5 text-b2-medium text-text-inverse transition-colors hover:bg-text-inverse/10 lg:w-auto"
                  >
                    Record payment
                  </button>
                </Link>
                <button
                  type="button"
                  className="h-11.5 flex-1 rounded-full bg-background-main px-5 text-b2-medium font-bold text-text-primary transition-colors hover:bg-primary-subtle lg:flex-none"
                >
                  Send pay link
                </button>
              </div>
            </section>
          ) : (
            // Baltimore – All clear state
            <section className="flex items-center gap-4 rounded-3xl bg-primary-subtle p-5 lg:px-6 lg:py-7">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-success-light text-success-base">
                <Check className="size-6" />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-h5-semibold text-text-primary lg:text-h4-semibold">
                  All clear
                </p>
                <p className="text-b2-regular text-text-secondary">
                  {customer.name} does not owe you anything
                  {customer.lastBought
                    ? `. Last bought ${customer.lastBought}.`
                    : "."}
                </p>
              </div>
            </section>
          )}

          {/* Baltimore – History section */}
          {history.length === 0 ? (
            <section className="flex flex-col gap-3">
              <h2 className="text-h5-bold text-text-primary lg:hidden">
                History
              </h2>
              <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border-default px-6 py-10 text-center">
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
            </section>
          ) : (
            <section className="flex flex-col gap-3 lg:gap-0 lg:overflow-hidden lg:rounded-3xl lg:border lg:border-background-muted">
              <div className="h-14.75 border-b border-b-border-subtle lg:px-6 lg:pb-3.5 lg:pt-5.5">
                <h2 className="text-h5-bold text-text-primary lg:text-b1-medium lg:font-semibold">
                  History
                </h2>
              </div>

              {/* Baltimore – desktop column headers */}
              <div
                className={`hidden h-12 border-b border-border-subtle ${HISTORY_COLUMNS}`}
              >
                {["Item", "Details", "Date", "Status"].map((title) => (
                  <div
                    key={title}
                    className="px-6 py-2.5 text-b3-regular text-text-secondary"
                  >
                    {title}
                  </div>
                ))}
                <div className="px-6 py-2.5 text-right text-b3-regular text-text-secondary">
                  Amount
                </div>
              </div>

              <ul className="flex flex-col">
                {history.map((item) => (
                  <li key={item.id}>
                    {/* mobile row */}
                    <div className="lg:hidden">
                      <MobileHistoryItem item={item} />
                    </div>
                    {/* desktop row */}
                    <HistoryRow item={item} />
                  </li>
                ))}
              </ul>
            </section>
          )}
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
              <AlertDialogTitle className="text-h4-bold font-bold text-text-primary">
                Are you sure you want to delete {customer.name}?
              </AlertDialogTitle>

              <AlertDialogDescription className="text-b1-medium text-text-secondary">
                This deletes the customer's history permanently.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full h-11.75 border-text-tertiary hover:bg-text-tertiary/8 border text-text-primary text-[16px] font-semibold tracking-[-2%] ">
                Cancel
              </AlertDialogCancel>

              {/* FREEDOM: Only confirm triggers the parent's deletion callback. */}
              <AlertDialogAction
                onClick={onDelete}
                className="rounded-full bg-[#B42318] text-[#FDECEC] hover:text-[#B42318] hover:border hover:border-[#B42318] hover:bg-[#FDECEC] py-3 px-4 h-11.25 text-[16px] font-semibold tracking-[-2%]"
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