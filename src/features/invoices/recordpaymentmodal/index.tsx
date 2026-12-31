import { useEffect, useState } from 'react';

import { Banknote, Check, CreditCard, X } from 'lucide-react';

import {
  useRecordPayment,
  type ManualPaymentMethod,
} from '@/api/customerpayment/customerPaymentApi';
import { shortReference, type ApiInvoice } from '@/api/invoices/invoicesApi';
import { formatNaira, koboToNaira, nairaToKobo } from '@/lib/money';
import { toast, toastApiError } from '@/lib/toast';

interface RecordPaymentModalProps {
  invoice: ApiInvoice;
  onClose: () => void;
}

type PaymentMode = 'full' | 'partial';

const modes: { label: string; value: PaymentMode }[] = [
  { label: 'Paid in full', value: 'full' },
  { label: 'Part payment', value: 'partial' },
];

// The backend records cash and POS. Transfers come in through the
// payment link and are marked paid by themselves.
const methods: {
  label: string;
  value: ManualPaymentMethod;
  icon: typeof Banknote;
}[] = [
  { label: 'Cash', value: 'cash', icon: Banknote },
  { label: 'POS', value: 'pos', icon: CreditCard },
];

export default function RecordPaymentModal({
  invoice,
  onClose,
}: RecordPaymentModalProps) {
  const outstandingKobo = invoice.outstandingKobo;

  const [mode, setMode] = useState<PaymentMode>('partial');
  const [method, setMethod] = useState<ManualPaymentMethod>('cash');
  const [partAmount, setPartAmount] = useState(''); // naira, as typed
  const [error, setError] = useState('');

  const record = useRecordPayment();
  const saving = record.isPending;

  const customerFirstName = invoice.customerName.split(' ')[0];

  // "Paid in full" is always the whole balance; part payment is typed in naira
  const typedNaira = Number(partAmount.replace(/,/g, ''));
  const amountKobo =
    mode === 'full'
      ? outstandingKobo
      : Number.isFinite(typedNaira)
        ? nairaToKobo(typedNaira)
        : 0;
  const remainingKobo = Math.max(0, outstandingKobo - amountKobo);

  const chooseMode = (next: PaymentMode) => {
    setMode(next);
    setError('');
  };

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) onClose();
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose, saving]);

  // Lock the page scroll behind the modal so only the modal can scroll.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const handleSave = () => {
    if (saving) return;
    setError('');

    if (
      mode === 'partial' &&
      (!Number.isFinite(typedNaira) || typedNaira <= 0)
    ) {
      setError('Enter an amount greater than zero.');
      return;
    }

    if (amountKobo > outstandingKobo) {
      setError('Amount cannot exceed the outstanding balance.');
      return;
    }

    record.mutate(
      { invoiceId: invoice._id, amountKobo, method },
      {
        onSuccess: ({ invoice: updated }) => {
          toast.success(
            updated.outstandingKobo === 0
              ? 'Payment recorded. Invoice fully paid.'
              : `Payment recorded. ${formatNaira(koboToNaira(updated.outstandingKobo))} still to pay.`,
          );
          onClose();
        },
        onError: (err) => toastApiError(err),
      },
    );
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-text-primary/55 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-payment-title"
        className="relative max-h-[94dvh] w-full overflow-y-auto overscroll-contain rounded-t-[22px] bg-background-main px-5 pb-5 pt-6 shadow-2xl [scrollbar-width:none] sm:max-h-[90vh] sm:max-w-[420px] sm:rounded-[18px] sm:px-5 sm:py-5 [&::-webkit-scrollbar]:hidden"
      >
        {/* Mobile handle */}
        <div className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-border-default sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="record-payment-title"
              className="text-lg font-bold text-text-primary"
            >
              Record Payment
            </h2>

            <p className="mt-1 text-xs text-text-secondary">
              {shortReference(invoice.invoiceReference)} ·{' '}
              {invoice.customerName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close payment modal"
            className="grid size-7 flex-none place-items-center rounded-full bg-background-muted text-text-primary transition hover:bg-border-default disabled:opacity-50 sm:bg-text-primary sm:text-text-inverse sm:hover:bg-text-primary/80"
          >
            <X size={14} />
          </button>
        </div>

        {/* Payment mode */}
        <div className="mt-4 grid grid-cols-2 rounded-full bg-primary-subtle p-1">
          {modes.map((item) => (
            <button
              key={item.value}
              type="button"
              disabled={saving}
              onClick={() => chooseMode(item.value)}
              aria-pressed={mode === item.value}
              className={`min-h-9 rounded-full px-2 text-xs font-semibold transition ${
                mode === item.value
                  ? 'bg-primary-base text-text-inverse shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Payment method */}
        <div className="mt-4">
          <p className="mb-2.5 text-sm font-medium text-text-primary">
            How did they pay?
          </p>

          <div className="grid grid-cols-2 gap-2">
            {methods.map((item) => {
              const Icon = item.icon;
              const selected = method === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={saving}
                  onClick={() => setMethod(item.value)}
                  aria-pressed={selected}
                  className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 transition ${
                    selected
                      ? 'border-primary-base bg-primary-subtle text-primary-base'
                      : 'border-border-default bg-background-main text-text-primary hover:border-primary-base hover:bg-primary-subtle'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-center text-xs font-medium leading-4">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Amount */}
        <div className="mt-4">
          <label
            htmlFor="payment-amount"
            className="mb-2 block text-xs font-medium text-text-secondary"
          >
            Amount received
          </label>

          <div className="flex h-11 items-center rounded-lg border border-primary-base bg-primary-subtle px-3">
            <span className="mr-2 text-base font-bold text-primary-base">
              ₦
            </span>

            {mode === 'full' ? (
              <span className="text-sm font-semibold text-text-primary opacity-70">
                {formatNaira(koboToNaira(outstandingKobo)).replace('₦', '')}
              </span>
            ) : (
              <input
                id="payment-amount"
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                value={partAmount}
                disabled={saving}
                onChange={(event) => {
                  setPartAmount(event.target.value);
                  setError('');
                }}
                placeholder="Enter amount"
                className="h-full w-full bg-transparent text-sm font-semibold text-text-primary outline-none placeholder:font-normal placeholder:text-text-tertiary disabled:opacity-70"
              />
            )}
          </div>
        </div>

        {/* Payment summary */}
        <div className="mt-3 space-y-2.5 rounded-lg bg-secondary-base/15 p-3.5">
          <div className="flex justify-between gap-3 text-xs text-secondary-base">
            <span>Still to pay</span>
            <span className="font-medium text-text-primary">
              {formatNaira(koboToNaira(outstandingKobo))}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-xs text-secondary-base">
            <span>Paid now</span>
            <span className="font-medium text-text-primary">
              {amountKobo > 0 ? '-' : ''}
              {formatNaira(koboToNaira(Math.min(amountKobo, outstandingKobo)))}
            </span>
          </div>

          <div className="flex justify-between gap-3 border-t border-secondary-base/50 pt-2.5 text-xs font-bold text-text-primary">
            <span>Remaining invoice balance</span>
            <span>{formatNaira(koboToNaira(remainingKobo))}</span>
          </div>
        </div>

        {/* OjaHub notice */}
        <div className="mt-3 flex gap-2 rounded-lg bg-success-light p-3">
          <Check size={13} className="mt-0.5 flex-none text-success-base" />

          <p className="text-xs leading-relaxed text-text-secondary">
            <span className="font-semibold text-text-primary">
              Paid through the OjaHub link?
            </span>{' '}
            You don&apos;t need to record it. Transfer and card payments are
            marked paid automatically.
          </p>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-text-tertiary">
          {customerFirstName} can still pay the rest by transfer with the
          payment link.
        </p>

        {/* Error */}
        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-error-base/20 bg-error-subtle px-3 py-3 text-sm text-error-base"
          >
            {error}
          </p>
        )}

        {/* Buttons */}
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="h-11 rounded-full border border-border-default bg-background-main px-7 text-sm font-semibold text-text-primary transition hover:bg-primary-subtle disabled:opacity-50 sm:min-w-[104px]"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={saving || outstandingKobo <= 0}
            onClick={handleSave}
            className="h-11 rounded-full bg-primary-base px-7 text-sm font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[140px]"
          >
            {saving
              ? 'Saving...'
              : mode === 'partial'
                ? 'Save part payment'
                : 'Save payment'}
          </button>
        </div>
      </section>
    </div>
  );
}
