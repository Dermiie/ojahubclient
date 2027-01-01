import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock3,
  Info,
  MessageCircle,
  Pencil,
  Receipt,
  Send,
  Share2,
} from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { parseApiError } from '@/api/api';
import {
  invoiceLabel,
  shortReference,
  useBookDown,
  useInvoice,
  useRemindCustomer,
  useResendInvoice,
  useSendDraft,
  whatsAppUrl,
  type InvoiceLabel,
  type SharedInvoice,
} from '@/api/invoices/invoicesApi';
import { useLocations } from '@/api/locations/locationsApi';
import { formatNaira, koboToNaira } from '@/lib/money';
import { toast, toastApiError } from '@/lib/toast';

import RecordPaymentModal from '../recordpaymentmodal';

const statusLabel: Record<InvoiceLabel, string> = {
  Draft: 'Draft · not sent yet',
  Waiting: 'Waiting for payment',
  'Booked down': 'Booked down · pays later',
  'Part-paid': 'Part-paid',
  Paid: 'Paid · verified',
};

const timeOf = (iso: string) =>
  new Date(iso).toLocaleString('en-NG', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

export default function InvoiceDetailPage() {
  // the route calls it invoiceNo; it holds the invoice's _id
  const { invoiceNo: invoiceId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const isDevRoute = location.pathname.startsWith('/__dev');

  const invoice = useInvoice(invoiceId);
  const { data: locations = [] } = useLocations();

  const sendDraft = useSendDraft();
  const bookDown = useBookDown();
  const resend = useResendInvoice();
  const remind = useRemindCustomer();
  const busy =
    sendDraft.isPending ||
    bookDown.isPending ||
    resend.isPending ||
    remind.isPending;

  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const goBack = () => {
    navigate(isDevRoute ? '/__dev/invoice-preview' : '/invoices');
  };

  if (invoice.isPending) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-background-main">
        <div className="flex items-center gap-3 text-sm font-medium text-primary-active">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary-light border-t-primary-base" />
          Loading invoice...
        </div>
      </div>
    );
  }

  if (invoice.isError) {
    const { status, message } = parseApiError(invoice.error);
    const notFound = status === 404 || status === 400;

    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-background-main px-5">
        <div className="w-full max-w-md rounded-2xl border border-border-default bg-background-main p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-subtle text-primary-active">
            <Receipt size={25} />
          </div>

          <h2 className="text-xl font-bold text-text-primary">
            {notFound ? 'Invoice not found' : 'Unable to load invoice'}
          </h2>

          <p className="mt-2 text-sm leading-6 text-text-secondary">
            {notFound ? 'This invoice no longer exists.' : message}
          </p>

          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary-base px-6 text-sm font-semibold text-text-inverse transition hover:bg-primary-hover"
            >
              <ArrowLeft size={16} />
              Back to invoices
            </button>

            {!notFound && (
              <button
                type="button"
                onClick={() => void invoice.refetch()}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border-default px-6 text-sm font-semibold text-text-primary transition hover:bg-background-card"
              >
                Try again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const data = invoice.data;
  const label = invoiceLabel(data);
  const isDraft = label === 'Draft';
  const isPaid = label === 'Paid';
  const isPartPaid = label === 'Part-paid';
  const isBookedDown = label === 'Booked down';

  const total = koboToNaira(data.amountKobo);
  const paid = koboToNaira(data.amountPaidKobo);
  const balance = koboToNaira(data.outstandingKobo);
  const locationName =
    locations.find((item) => item._id === data.locationId)?.name ??
    'your location';

  const paidPercent =
    total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

  const ringTone = isPartPaid
    ? 'border-text-inverse/10'
    : 'border-primary-base/10';

  const customerFirstName = data.customerName.split(' ')[0];

  // Generate initials from the first two words of the customer name.
  const customerInitials = data.customerName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

  const lastPayment = [...data.activities]
    .reverse()
    .find((activity) => activity.type.startsWith('payment_'));

  const heroNote = isDraft
    ? 'No stock taken and no payment link yet'
    : isPaid
      ? `Paid in full${lastPayment ? ` · ${timeOf(lastPayment.createdAt)}` : ''}`
      : paid > 0
        ? `${formatNaira(paid)} paid · ${formatNaira(balance)} remaining`
        : `${formatNaira(balance)} still to pay`;

  // Every action that makes a payment link shows it on the Ready screen
  const showReady = (shared: SharedInvoice) =>
    navigate(
      isDevRoute
        ? `/__dev/invoice-ready/${shared.invoice._id}`
        : `/invoices/${shared.invoice._id}/ready`,
      { state: { shared } },
    );

  const linkActions = { onSuccess: showReady, onError: toastApiError };

  const sendInvoice = () => sendDraft.mutate(data._id, linkActions);
  const resendInvoice = () => resend.mutate(data._id, linkActions);
  const remindCustomer = () => remind.mutate(data._id, linkActions);

  const bookMeDown = () =>
    bookDown.mutate(data._id, {
      onSuccess: (booked) =>
        toast.success(
          `Booked down. ${booked.customerName} owes ${formatNaira(koboToNaira(booked.outstandingKobo))}.`,
        ),
      onError: toastApiError,
    });

  const editDraft = () => navigate('/invoices/new', { state: { draft: data } });

  const viewPayment = () => navigate('/payments');

  // a plain summary for the customer; opened straight from the click
  const receiptUrl = whatsAppUrl(
    data.customerPhone,
    [
      `Receipt from your seller`,
      `Invoice: ${shortReference(data.invoiceReference)}`,
      ...data.items.map(
        (item) =>
          `${item.productName} × ${item.quantity}: ${formatNaira(koboToNaira(item.lineTotalKobo))}`,
      ),
      `Total paid: ${formatNaira(paid)}`,
      'Thank you!',
    ].join('\n'),
  );

  // Buttons, by status. The first is the outline one, the second the main one.
  const secondaryButton =
    'inline-flex h-9 items-center gap-2 rounded-full border border-border-default bg-background-main px-4 text-[11px] font-semibold text-text-primary transition hover:bg-background-card disabled:opacity-50';
  const primaryButton =
    'inline-flex h-9 items-center gap-2 rounded-full bg-primary-base px-4 text-[11px] font-semibold text-text-inverse transition hover:bg-primary-hover disabled:opacity-50';
  const mobileSecondary =
    'flex h-11 items-center justify-center gap-2 rounded-full border border-border-default bg-background-main text-[11px] font-semibold text-text-primary transition hover:bg-background-card disabled:opacity-50';
  const mobilePrimary =
    'flex h-11 items-center justify-center gap-2 rounded-full bg-primary-base text-[11px] font-semibold text-text-inverse transition hover:bg-primary-hover disabled:opacity-50';

  const renderActions = (mobile: boolean) => {
    const secondary = mobile ? mobileSecondary : secondaryButton;
    const primary = mobile ? mobilePrimary : primaryButton;

    if (isDraft) {
      return (
        <>
          <button
            type="button"
            onClick={editDraft}
            disabled={busy}
            className={secondary}
          >
            <Pencil size={14} />
            Edit
          </button>
          <button
            type="button"
            onClick={bookMeDown}
            disabled={busy}
            className={secondary}
          >
            Book me down
          </button>
          <button
            type="button"
            onClick={sendInvoice}
            disabled={busy}
            className={primary}
          >
            <Send size={14} />
            {sendDraft.isPending ? 'Sending...' : 'Send invoice'}
          </button>
        </>
      );
    }

    if (isPaid) {
      return (
        <>
          <button type="button" onClick={viewPayment} className={secondary}>
            View payment
          </button>
          <a
            href={receiptUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={primary}
          >
            <Share2 size={14} />
            Share receipt
          </a>
        </>
      );
    }

    if (isPartPaid) {
      return (
        <>
          <button
            type="button"
            onClick={() => setShowPaymentModal(true)}
            disabled={busy}
            className={secondary}
          >
            Paid another way
          </button>
          <button
            type="button"
            onClick={remindCustomer}
            disabled={busy}
            className={primary}
          >
            <MessageCircle size={14} />
            Remind {customerFirstName} to pay the rest
          </button>
        </>
      );
    }

    // Waiting, or Booked down (which has no link until a reminder)
    return (
      <>
        <button
          type="button"
          onClick={isBookedDown ? remindCustomer : resendInvoice}
          disabled={busy}
          className={secondary}
        >
          <MessageCircle size={14} />
          {isBookedDown ? 'Send payment link' : 'Resend on WhatsApp'}
        </button>
        <button
          type="button"
          onClick={() => setShowPaymentModal(true)}
          disabled={busy}
          className={primary}
        >
          <Receipt size={14} />
          Record payment
        </button>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-background-main pb-8">
      <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-9 lg:py-6">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={goBack}
              aria-label="Back to invoices"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-default text-primary-active transition hover:bg-primary-subtle"
            >
              <ArrowLeft size={17} />
            </button>

            <div className="min-w-0">
              <p className="hidden text-[10px] font-medium text-text-tertiary sm:block">
                Invoices
              </p>

              <h1 className="text-xl font-bold text-text-primary sm:mt-0.5">
                {shortReference(data.invoiceReference)}
              </h1>
            </div>
          </div>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2 sm:flex">
            {renderActions(false)}
          </div>
        </div>

        {/* Invoice summary card */}
        <section
          className={`relative mb-5 min-h-[132px] overflow-hidden rounded-[17px] px-5 py-5 sm:px-7 sm:py-6 ${
            isPartPaid
              ? 'bg-primary-active text-text-inverse'
              : 'bg-success-light text-text-primary'
          }`}
        >
          {/* Decorative rings */}
          <div
            className={`pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full border ${ringTone}`}
          />
          <div
            className={`pointer-events-none absolute -right-1 -top-16 h-52 w-52 rounded-full border ${ringTone}`}
          />
          <div
            className={`pointer-events-none absolute right-9 -top-8 h-36 w-36 rounded-full border ${ringTone}`}
          />

          {isPartPaid ? (
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-text-inverse/15 px-2.5 py-1 text-[9px] font-semibold text-text-inverse">
                <span className="size-1.5 rounded-full bg-text-inverse" />
                {statusLabel[label]}
              </span>

              <p className="mt-3 text-[10px] text-text-secondary-inverse">
                Still to pay
              </p>

              <h2 className="mt-1 text-[30px] font-bold tracking-tight sm:text-[36px]">
                {formatNaira(balance)}
              </h2>

              {/* Payment progress */}
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-text-inverse/20">
                <div
                  className="h-full rounded-full bg-primary-light"
                  style={{ width: `${paidPercent}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between gap-3 text-[9px] text-text-secondary-inverse">
                <span>{formatNaira(paid)} paid · verified</span>
                <span>of {formatNaira(total)}</span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <div className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-secondary-base px-1.5 text-[9px] font-bold text-text-inverse">
                  {customerInitials || 'CU'}
                </div>

                <span className="text-[10px] font-semibold text-text-inverse">
                  {data.customerName}
                </span>
              </div>
            </div>
          ) : (
            <div className="relative z-10">
              <span
                className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${
                  isPaid ? 'text-success-base' : 'text-text-secondary'
                }`}
              >
                {isPaid ? (
                  <span className="size-1.5 rounded-full bg-success-base" />
                ) : (
                  <Clock3 size={11} />
                )}
                {statusLabel[label]}
              </span>

              {/* Figma shows invoice total here, not remaining balance */}
              <h2 className="mt-2 text-[30px] font-bold tracking-tight sm:text-[36px]">
                {formatNaira(total)}
              </h2>

              <div className="mt-1 flex items-center gap-2">
                <div className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-background-main px-1.5 text-[9px] font-bold text-text-primary">
                  {customerInitials || 'CU'}
                </div>

                <span className="text-[10px] font-semibold text-text-primary">
                  {data.customerName}
                </span>
              </div>

              <p className="mt-3 text-[9px] leading-4 text-text-secondary">
                {heroNote}
              </p>
            </div>
          )}
        </section>

        {/* Activity and Items */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
          {/* Activity, oldest first, straight from the server */}
          <section className="rounded-xl border border-border-default bg-background-main p-4 sm:p-5">
            <h2 className="mb-5 text-[12px] font-bold text-text-primary">
              Activity
            </h2>

            <div className="relative space-y-5">
              <div className="absolute bottom-4 left-[6px] top-2 w-px bg-primary-base" />

              {data.activities.map((activity) => (
                <div
                  key={`${activity.type}-${activity.createdAt}`}
                  className="relative flex gap-3"
                >
                  <div className="relative z-10 flex h-[13px] w-[13px] shrink-0 items-center justify-center rounded-full bg-primary-base text-text-inverse ring-4 ring-background-main">
                    <Check size={9} strokeWidth={3} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-text-primary">
                      {activity.description}
                    </p>

                    <p className="mt-1 text-[9px] leading-4 text-text-secondary">
                      {timeOf(activity.createdAt)}
                      {activity.amountKobo
                        ? ` · ${formatNaira(koboToNaira(activity.amountKobo))}`
                        : ''}
                    </p>
                  </div>
                </div>
              ))}

              {/* What comes next */}
              {!isPaid && (
                <div className="relative flex gap-3">
                  <div className="relative z-10 flex h-[13px] w-[13px] shrink-0 items-center justify-center rounded-full border border-dashed border-primary-base bg-background-main ring-4 ring-background-main" />

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-text-primary">
                      {isDraft
                        ? 'Not sent yet'
                        : `${formatNaira(balance)} still to pay`}
                    </p>

                    <p className="mt-1 text-[9px] leading-4 text-text-secondary">
                      {isDraft
                        ? `Send it to give ${customerFirstName} a payment link`
                        : isBookedDown
                          ? `Send a payment link when ${customerFirstName} is ready to pay`
                          : `${customerFirstName} can pay with the payment link`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Items */}
          <section
            className={`bg-background-main sm:block sm:rounded-xl sm:border sm:border-border-default sm:p-5 ${
              isPartPaid ? 'hidden' : ''
            }`}
          >
            <h2 className="mb-4 text-[12px] font-bold text-text-primary sm:mb-5">
              Items
            </h2>

            <div className="space-y-4">
              {data.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-start justify-between gap-3"
                >
                  <p className="min-w-0 break-words text-[10px] font-medium leading-5 text-text-primary">
                    {item.productName}{' '}
                    <span className="text-text-secondary">
                      · {item.quantity} ×{' '}
                      {formatNaira(koboToNaira(item.unitPriceKobo))}
                    </span>
                  </p>

                  <p className="shrink-0 text-[10px] font-semibold text-text-primary">
                    {formatNaira(koboToNaira(item.lineTotalKobo))}
                  </p>
                </div>
              ))}
            </div>

            <div className={isPaid ? 'hidden sm:block' : ''}>
              <div className="my-4 border-t border-border-subtle" />

              {isPaid ? (
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-text-primary">
                    Total paid
                  </span>

                  <span className="text-[11px] font-bold text-text-primary">
                    {formatNaira(paid)}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-text-secondary">
                      Total due
                    </span>

                    <span className="text-[11px] font-bold text-text-primary">
                      {formatNaira(total)}
                    </span>
                  </div>

                  {paid > 0 && (
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-text-secondary">
                        Total paid
                      </span>

                      <span className="text-[10px] font-bold text-success-base">
                        {formatNaira(paid)}
                      </span>
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-text-secondary">
                      Still to pay
                    </span>

                    <span className="text-[10px] font-bold text-text-primary">
                      {formatNaira(balance)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        {/* Stock note */}
        {!isPaid && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-secondary-base/15 p-3">
            <Info size={14} className="mt-0.5 flex-none text-secondary-base" />

            <p className="text-[10px] leading-4 text-text-secondary">
              {isDraft
                ? `Stock will be taken from ${locationName} when you send or book down this invoice.`
                : `Stock was taken from ${locationName} when this invoice was ${isBookedDown ? 'booked down' : 'sent'}.`}
            </p>
          </div>
        )}

        {/* Mobile actions */}
        <div className="mt-5 grid grid-cols-1 gap-2 sm:hidden">
          {renderActions(true)}
        </div>
      </div>

      {/* Record Payment Modal */}
      {showPaymentModal && (
        <RecordPaymentModal
          invoice={data}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
}
