import {
  AlertTriangle,
  ArrowLeft,
  Box,
  CalendarDays,
  ShieldCheck,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';

import { parseApiError } from '@/api/api';
import {
  useBookDown,
  useCreateInvoice,
  useInvoiceReview,
  useSaveDraft,
  useSendDraft,
  useUpdateDraft,
  type SharedInvoice,
} from '@/api/invoices/invoicesApi';
import { Button } from '@/components/ui/button';
import { formatNaira, koboToNaira } from '@/lib/money';
import { toast, toastApiError } from '@/lib/toast';
import type { ReviewState } from '../invoiceformstate';

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

// The card shown when there is nothing to review, or the review failed
function ReviewMessage({
  title,
  text,
  onBack,
  onRetry,
}: {
  title: string;
  text: string;
  onBack: () => void;
  onRetry?: () => void;
}) {
  return (
    <main className="min-h-[350px] bg-background-main p-5 sm:p-8">
      <div className="mx-auto max-w-xl rounded-2xl border border-border-default bg-background-main p-6 sm:p-8">
        <h1 className="text-xl font-bold text-text-primary sm:text-2xl">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-7 text-text-secondary sm:text-base">
          {text}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            className="rounded-full bg-primary-base px-6 py-3 text-sm font-semibold text-text-inverse hover:bg-primary-hover"
            onClick={onBack}
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to invoice
          </Button>

          {onRetry && (
            <Button
              variant="outline"
              className="rounded-full border-primary-base px-6 py-3 text-sm font-semibold text-primary-base hover:bg-primary-subtle"
              onClick={onRetry}
            >
              Try again
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ReviewPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as ReviewState | null;
  const input = state?.input;
  const draftId = state?.draftId;

  // const isDev = location.pathname.startsWith('/__dev');
  const backPath = '/invoices/new';

  // the server works out prices, totals and stock; nothing is saved yet
  const review = useInvoiceReview(input);

  const createInvoice = useCreateInvoice();
  const saveDraft = useSaveDraft();
  const updateDraft = useUpdateDraft();
  const sendDraft = useSendDraft();
  const bookDown = useBookDown();

  const sending =
    createInvoice.isPending ||
    saveDraft.isPending ||
    updateDraft.isPending ||
    sendDraft.isPending ||
    bookDown.isPending;

  // Edit: back to New invoice with everything the trader chose
  const goBack = () =>
    navigate(backPath, { state: state ? { back: state } : undefined });

  if (!input) {
    return (
      <ReviewMessage
        title="Nothing to review"
        text="Add a customer and at least one product first."
        onBack={() => navigate(backPath)}
      />
    );
  }

  if (review.isPending) {
    return (
      <main className="flex min-h-[350px] items-center justify-center bg-background-main">
        <div className="text-center">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-border-default border-t-primary-base" />
          <p className="mt-3 text-sm text-text-tertiary">
            Working out prices and stock...
          </p>
        </div>
      </main>
    );
  }

  if (review.isError) {
    // e.g. "No suitable price has been configured for Swiss Voile…"
    return (
      <ReviewMessage
        title="We couldn't review this invoice"
        text={parseApiError(review.error).message}
        onBack={goBack}
        onRetry={() => void review.refetch()}
      />
    );
  }

  const data = review.data;
  const customerName = data.customer.name;
  const firstName = customerName.split(' ')[0];
  // sending and booking down take stock; saving a draft doesn't
  const canTakeStock = !data.hasInsufficientStock;
  const shortItems = data.items.filter((item) => !item.hasSufficientStock);

  const today = new Date().toLocaleDateString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // saves the draft (new or edited) and gives back its id
  const keepDraft = async () => {
    const draft = draftId
      ? await updateDraft.mutateAsync({ invoiceId: draftId, input })
      : await saveDraft.mutateAsync(input);
    return draft._id;
  };

  const showReady = (shared: SharedInvoice) =>
    navigate(`/invoices/${shared.invoice._id}/ready`, {
      state: { shared },
      replace: true,
    });

  // Create and send: a new invoice in one call; an edited draft is saved, then send
  const send = async () => {
    try {
      if (draftId) {
        await keepDraft();
        showReady(await sendDraft.mutateAsync(draftId));
      } else {
        showReady(await createInvoice.mutateAsync(input));
      }
    } catch (error) {
      toastApiError(error);
      void review.refetch(); // stock may have changed: show it again
    }
  };

  // Save draft: no stock, no link
  const saveAsDraft = async () => {
    try {
      const id = await keepDraft();
      toast.success('Draft saved');
      navigate(`/invoices/${id}`, { replace: true });
    } catch (error) {
      toastApiError(error);
    }
  };

  // Book me down: only drafts can be booked down, so save first
  const bookMeDown = async () => {
    let id: string | undefined;
    try {
      id = await keepDraft();
      const invoice = await bookDown.mutateAsync(id);
      toast.success(
        `Booked down. ${invoice.customerName} owes ${formatNaira(koboToNaira(invoice.outstandingKobo))}.`,
      );
      navigate(`/invoices/${invoice._id}`, { replace: true });
    } catch (error) {
      toastApiError(error);
      // the draft was saved even if booking down failed: open it
      if (id) navigate(`/invoices/${id}`, { replace: true });
    }
  };

  return (
    <main className="w-full min-w-0 bg-background-main px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      {/* Page heading */}
      <header className="mb-7">
        <button
          type="button"
          onClick={goBack}
          className="mb-4 inline-flex size-9 items-center justify-center rounded-full border border-border-default bg-background-main text-primary-base transition hover:bg-primary-subtle"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>

        <p className="text-sm font-medium text-text-secondary">Invoices</p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Review before sending
        </h1>

        <p className="mt-2 text-sm leading-6 text-text-secondary sm:text-base">
          This is what {firstName} will see when they open the link.
        </p>
      </header>

      {/* Main Figma layout */}
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-2 xl:gap-6">
        {/* LEFT: Invoice preview */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-border-default bg-background-main">
          {/* Business and invoice heading */}
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-4 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="grid size-10 flex-none place-items-center rounded-full bg-secondary-base text-sm font-bold text-text-inverse">
                {initialsOf(data.business.name) || 'OH'}
              </div>

              <div className="min-w-0">
                <p className="truncate text-base font-bold text-text-primary">
                  {data.business.name}
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  {data.location.name}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-xs font-semibold text-text-secondary">
                INVOICE
              </p>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                {draftId ? 'Draft' : 'New invoice'}
              </p>
              <p className="mt-1 text-xs text-text-secondary">{today}</p>
            </div>
          </div>

          {/* Customer information */}
          <div className="flex items-start justify-between gap-3 px-4 py-5 sm:px-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Bill to
              </p>

              <div className="mt-3 flex items-center gap-3">
                <div className="grid size-10 flex-none place-items-center rounded-xl bg-primary-subtle text-sm font-semibold text-primary-base">
                  {initialsOf(customerName)}
                </div>

                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-text-primary sm:text-base">
                    {customerName}
                  </p>

                  <p className="mt-1 text-sm text-text-secondary">
                    {data.customer.phone}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-none text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Date issued
              </p>

              <div className="mt-3 flex items-center gap-2 text-sm font-medium text-text-primary">
                <CalendarDays size={16} className="text-primary-base" />
                {today}
              </div>
            </div>
          </div>

          {/* Product list */}
          <div className="px-4 pb-4 sm:px-5 sm:pb-5">
            <div className="overflow-hidden rounded-xl border border-border-subtle">
              {/* Table heading */}
              <div className="grid grid-cols-[minmax(0,1fr)_48px_100px] gap-2 border-b border-border-subtle bg-primary-subtle px-3 py-3 text-xs font-semibold uppercase tracking-wide text-text-primary sm:grid-cols-[minmax(0,1fr)_55px_115px] sm:px-4">
                <span>Product</span>
                <span className="text-center">Qty</span>
                <span className="text-right">Amount</span>
              </div>

              {/* Product rows */}
              <div className="divide-y divide-border-subtle">
                {data.items.map((item) => (
                  <div
                    key={item.productId}
                    className="grid grid-cols-[minmax(0,1fr)_48px_100px] items-center gap-2 px-3 py-4 sm:grid-cols-[minmax(0,1fr)_55px_115px] sm:px-4"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium text-text-primary">
                        {item.productName}
                      </p>
                      <p className="mt-1 text-xs text-text-secondary">
                        {formatNaira(koboToNaira(item.unitPriceKobo))} per unit
                      </p>
                      {!item.hasSufficientStock && (
                        <p className="mt-1 text-xs font-medium text-error-base">
                          Only {item.availableQuantity} left at{' '}
                          {data.location.name}
                        </p>
                      )}
                    </div>

                    <span className="text-center text-sm font-medium text-text-primary">
                      {item.quantity}
                    </span>

                    <span className="text-right text-sm font-semibold text-text-primary">
                      {formatNaira(koboToNaira(item.lineTotalKobo))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total due */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-primary-light bg-primary-subtle px-4 py-4">
              <span className="text-sm font-semibold text-text-primary sm:text-base">
                Total due
              </span>

              <span className="text-xl font-bold text-primary-active sm:text-2xl">
                {formatNaira(koboToNaira(data.amountKobo))}
              </span>
            </div>

            <p className="mt-2 text-xs text-text-tertiary">
              {data.priceProfile.name} prices
            </p>
          </div>
        </section>

        {/* RIGHT: Alerts and actions */}
        <aside className="min-w-0 space-y-4">
          {/* How the customer pays */}
          <section className="flex gap-3 rounded-2xl border border-success-base/20 bg-success-light p-4 sm:p-5">
            <div className="grid size-10 flex-none place-items-center rounded-full bg-background-main">
              <ShieldCheck size={20} className="text-success-base" />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-success-base sm:text-base">
                Paid through a secure link
              </h2>

              <p className="mt-2 text-sm leading-6 text-text-primary">
                {customerName} gets a payment link on WhatsApp. When they pay,
                OjaHub confirms it and marks this invoice paid.
              </p>
            </div>
          </section>

          {/* Stock notice: when it is taken, or what is short */}
          {canTakeStock ? (
            <section className="flex gap-3 rounded-2xl border border-primary-light bg-background-main p-4 sm:p-5">
              <div className="grid size-10 flex-none place-items-center rounded-full bg-primary-subtle">
                <Box size={20} className="text-primary-base" />
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-text-primary sm:text-base">
                  Stock is taken when you send
                </h2>

                <p className="mt-2 text-sm leading-6 text-text-secondary">
                  Sending or booking down takes these items from{' '}
                  {data.location.name}. Saving a draft takes nothing.
                </p>
              </div>
            </section>
          ) : (
            <section
              role="alert"
              className="flex gap-3 rounded-2xl border border-error-base/20 bg-error-subtle p-4 sm:p-5"
            >
              <div className="grid size-10 flex-none place-items-center rounded-full bg-background-main">
                <AlertTriangle size={20} className="text-error-base" />
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-error-base sm:text-base">
                  Not enough stock at {data.location.name}
                </h2>

                <p className="mt-2 text-sm leading-6 text-text-primary">
                  {shortItems
                    .map(
                      (item) =>
                        `${item.productName}: ${item.availableQuantity} left`,
                    )
                    .join(' · ')}
                  . Edit the quantities or the location, or save it as a draft
                  for now.
                </p>
              </div>
            </section>
          )}

          {/* Actions */}
          <div className="space-y-1 md:space-y-3">
            <div className="flex flex-col gap-1 md:gap-3 pt-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={sending}
                onClick={goBack}
                className="py-2 md:py-4 flex-1 rounded-full border border-primary-base bg-background-main text-sm font-semibold text-primary-base hover:bg-primary-subtle"
              >
                Edit
              </Button>

              <Button
                type="button"
                disabled={sending || !canTakeStock}
                onClick={send}
                className="py-2 md:py-4 flex-[1.8] rounded-full bg-primary-base
                 border border-primary-base  text-sm font-semibold text-text-inverse hover:bg-primary-hover"
              >
                {sending ? 'Please wait...' : 'Create and send'}
              </Button>
            </div>

            <div className="flex flex-col gap-1 md:gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={sending}
                onClick={saveAsDraft}
                className="py-2 md:py-4 flex-1 rounded-full border border-border-default bg-background-main text-sm font-semibold text-text-primary hover:bg-background-card"
              >
                Save draft
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={sending || !canTakeStock}
                onClick={bookMeDown}
                className="py-2 md:py-4 flex-1 rounded-full border border-secondary-base bg-background-main text-sm font-semibold text-secondary-base hover:bg-secondary-base/10"
              >
                Book me down
              </Button>
            </div>
          </div>
          <p className="text-xs leading-5 text-text-tertiary">
            Book me down: {firstName} takes the goods now and pays later. No
            payment link is sent; you can remind them from the invoice.
          </p>
        </aside>
      </div>
    </main>
  );
}
