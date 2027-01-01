import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  Check,
  Clock3,
  Copy,
  Landmark,
  Loader2,
  LockKeyhole,
  Receipt,
  RotateCcw,
} from 'lucide-react';
import { useParams } from 'react-router';

import logo from '@/assets/logo/Logo-forgot password.svg';
import { parseApiError } from '@/api/api';
import {
  useConfirmTransfer,
  useStartTransfer,
  type ConfirmedTransfer,
  type StartedTransfer,
} from '@/api/customerpayment/customerPaymentApi';
import {
  shortReference,
  useCheckout,
  type CheckoutInvoice,
} from '@/api/invoices/invoicesApi';
import { formatNaira, nairaToKobo, parseNaira } from '@/lib/money';
import { toast } from '@/lib/toast';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const dayOf = (iso: string) =>
  new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function PayInvoicePage() {
  const { token = '' } = useParams();
  const checkout = useCheckout(token);

  // what has happened so far, in order
  const [started, setStarted] = useState<StartedTransfer | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedTransfer | null>(null);

  // Paid: show this first. The link stops working once the invoice is paid,
  // so the checkout reload after confirming would otherwise show an error.
  if (confirmed && started) {
    return (
      <PayShell>
        <PaidScreen amountKobo={started.amountKobo} confirmed={confirmed} />
      </PayShell>
    );
  }

  if (checkout.isPending) {
    return (
      <PayShell>
        <div
          role="status"
          className="flex items-center justify-center gap-3 py-24 text-sm font-medium text-primary-active"
        >
          <span className="size-5 animate-spin rounded-full border-2 border-primary-light border-t-primary-base" />
          Opening your invoice...
        </div>
      </PayShell>
    );
  }

  if (checkout.isError) {
    const { status, message } = parseApiError(checkout.error);
    // 404: wrong or old link. 410: expired, paid, or closed (the server says which).
    const gone = status === 404 || status === 410;

    return (
      <PayShell>
        <MessageCard
          title={
            status === 404
              ? 'This payment link is not valid'
              : status === 410
                ? 'This link can no longer take payments'
                : 'We could not open this invoice'
          }
          body={
            status === 404
              ? 'Check that you opened the full link, or ask your seller to send a new one.'
              : status === 410
                ? `${message} Ask your seller if you need a new link.`
                : message
          }
          action={
            gone ? null : (
              <button
                type="button"
                onClick={() => void checkout.refetch()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary-base px-6 text-sm font-semibold text-text-inverse transition hover:bg-primary-hover"
              >
                <RotateCcw size={16} />
                Try again
              </button>
            )
          }
        />
      </PayShell>
    );
  }

  const invoice = checkout.data;

  return (
    <PayShell>
      <InvoiceSummary invoice={invoice} />

      {started ? (
        <TransferStep
          token={token}
          started={started}
          onConfirmed={setConfirmed}
          onStartAgain={() => setStarted(null)}
        />
      ) : (
        <AmountStep token={token} invoice={invoice} onStarted={setStarted} />
      )}
    </PayShell>
  );
}

// ---------- The invoice ----------

function InvoiceSummary({ invoice }: { invoice: CheckoutInvoice }) {
  const paid = invoice.amountPaidKobo;
  const paidPercent =
    invoice.amountKobo > 0
      ? Math.min(100, Math.round((paid / invoice.amountKobo) * 100))
      : 0;

  return (
    <section className="rounded-2xl border border-border-default bg-background-main p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-text-secondary">
            {/* TODO(backend): show the business name once checkout sends it */}
            Invoice from your seller
          </p>
          <h1 className="mt-1 text-lg font-bold text-text-primary">
            For {invoice.customerName}
          </h1>
        </div>

        <span className="shrink-0 rounded-full bg-primary-subtle px-2.5 py-1 text-[11px] font-semibold text-primary-active">
          {shortReference(invoice.invoiceReference)}
        </span>
      </div>

      <ul className="mt-5 space-y-3">
        {invoice.items.map((item, index) => (
          <li
            key={`${item.productName}-${index}`}
            className="flex items-start justify-between gap-3 text-sm"
          >
            <span className="min-w-0 break-words text-text-primary">
              {item.productName}{' '}
              <span className="text-text-secondary">
                · {item.quantity} × {formatNaira(item.unitPriceKobo)}
              </span>
            </span>
            <span className="shrink-0 font-semibold text-text-primary">
              {formatNaira(item.lineTotalKobo)}
            </span>
          </li>
        ))}
      </ul>

      <div className="my-4 border-t border-border-subtle" />

      <div className="flex items-center justify-between text-sm">
        <span className="text-text-secondary">Total</span>
        <span className="font-semibold text-text-primary">
          {formatNaira(invoice.amountKobo)}
        </span>
      </div>

      {paid > 0 && (
        <>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-text-secondary">Already paid</span>
            <span className="font-semibold text-success-base">
              {formatNaira(paid)}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-primary-subtle">
            <div
              className="h-full rounded-full bg-primary-base"
              style={{ width: `${paidPercent}%` }}
            />
          </div>
        </>
      )}

      <div className="mt-4 flex items-center justify-between rounded-xl bg-success-light px-4 py-3">
        <span className="text-sm font-semibold text-text-primary">
          Still to pay
        </span>
        <span className="text-xl font-bold text-text-primary">
          {formatNaira(invoice.outstandingKobo)}
        </span>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-text-tertiary">
        <Clock3 size={12} />
        This link works until {dayOf(invoice.checkoutTokenExpiresAt)}
      </p>
    </section>
  );
}

// ---------- Step 1: how much, and an email for Paystack ----------

function AmountStep({
  token,
  invoice,
  onStarted,
}: {
  token: string;
  invoice: CheckoutInvoice;
  onStarted: (started: StartedTransfer) => void;
}) {
  const outstanding = invoice.outstandingKobo;

  const [payPart, setPayPart] = useState(false);
  const [partAmount, setPartAmount] = useState(''); // naira, as typed
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const start = useStartTransfer(token);

  const typedNaira = parseNaira(partAmount);
  const amountKobo = payPart
    ? typedNaira === null
      ? 0
      : nairaToKobo(typedNaira)
    : outstanding;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (start.isPending) return;
    setError('');

    if (amountKobo <= 0) {
      setError('Enter the amount you want to pay.');
      return;
    }
    if (amountKobo > outstanding) {
      setError(`You can pay up to ${formatNaira(outstanding)}.`);
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    start.mutate(
      { amountKobo, customerEmail: email.trim() },
      {
        onSuccess: onStarted,
        onError: (err) => setError(parseApiError(err).message),
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-4 rounded-2xl border border-border-default bg-background-main p-5"
    >
      <h2 className="text-sm font-bold text-text-primary">
        How much are you paying?
      </h2>

      <div className="mt-3 grid grid-cols-2 rounded-full bg-primary-subtle p-1">
        {[
          { label: 'Pay all', value: false },
          { label: 'Pay part', value: true },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={payPart === option.value}
            onClick={() => {
              setPayPart(option.value);
              setError('');
            }}
            className={`min-h-9 rounded-full text-xs font-semibold transition ${
              payPart === option.value
                ? 'bg-primary-base text-text-inverse shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {payPart && (
        <div className="mt-4">
          <label
            htmlFor="pay-amount"
            className="mb-2 block text-xs font-medium text-text-secondary"
          >
            Amount (up to {formatNaira(outstanding)})
          </label>
          <div className="flex h-11 items-center rounded-lg border border-border-default bg-background-main px-3 focus-within:border-primary-base">
            <span className="mr-2 font-bold text-primary-base">₦</span>
            <input
              id="pay-amount"
              inputMode="decimal"
              autoComplete="off"
              value={partAmount}
              onChange={(event) => {
                setPartAmount(event.target.value);
                setError('');
              }}
              placeholder="e.g. 20,000"
              className="h-full w-full bg-transparent text-sm font-semibold text-text-primary outline-none placeholder:font-normal placeholder:text-text-tertiary"
            />
          </div>
        </div>
      )}

      <div className="mt-4">
        <label
          htmlFor="pay-email"
          className="mb-2 block text-xs font-medium text-text-secondary"
        >
          Your email
        </label>
        <input
          id="pay-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError('');
          }}
          placeholder="you@example.com"
          className="h-11 w-full rounded-lg border border-border-default bg-background-main px-3 text-sm text-text-primary outline-none placeholder:text-text-tertiary focus:border-primary-base"
        />
        <p className="mt-1.5 text-[11px] text-text-tertiary">
          Our payment partner, Paystack, needs it for your transfer.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-error-base/20 bg-error-subtle px-3 py-3 text-sm text-error-base"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={start.isPending}
        className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary-base text-sm font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {start.isPending ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Getting bank details...
          </>
        ) : (
          <>
            <Landmark size={16} />
            Pay {amountKobo > 0 ? formatNaira(amountKobo) : ''} by transfer
          </>
        )}
      </button>
    </form>
  );
}

// ---------- Step 2: transfer to the account, then confirm ----------

function TransferStep({
  token,
  started,
  onConfirmed,
  onStartAgain,
}: {
  token: string;
  started: StartedTransfer;
  onConfirmed: (confirmed: ConfirmedTransfer) => void;
  onStartAgain: () => void;
}) {
  const bank = started.transferInstructions;
  const confirm = useConfirmTransfer(token);

  const [copied, setCopied] = useState(false);
  const [notYet, setNotYet] = useState('');

  // a clock for the countdown; the account stops taking money at expiresAt
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const secondsLeft = Math.max(
    0,
    Math.floor((new Date(bank.expiresAt).getTime() - now) / 1000),
  );
  const expired = secondsLeft === 0;
  const countdown = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`;

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(bank.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Could not copy. Type the account number instead.');
    }
  };

  const checkPayment = () => {
    setNotYet('');
    confirm.mutate(started.reference, {
      onSuccess: onConfirmed,
      onError: (err) => {
        const { status, message } = parseApiError(err);
        setNotYet(
          status === 400
            ? "We haven't received your transfer yet. Transfers can take a few minutes, so try again shortly."
            : message,
        );
      },
    });
  };

  return (
    <section className="mt-4 rounded-2xl border border-border-default bg-background-main p-5">
      <h2 className="text-sm font-bold text-text-primary">
        Transfer exactly {formatNaira(bank.amountKobo)}
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-text-secondary">
        {bank.instruction}
      </p>

      <dl className="mt-4 divide-y divide-border-subtle rounded-xl bg-background-card px-4">
        <div className="flex items-center justify-between gap-3 py-3">
          <dt className="shrink-0 text-xs text-text-secondary">Bank</dt>
          <dd className="text-sm font-semibold text-text-primary">
            {bank.bankName}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-3">
          <dt className="shrink-0 text-xs text-text-secondary">
            Account number
          </dt>
          <dd className="flex items-center gap-2">
            <span className="text-base font-bold tracking-wider text-text-primary">
              {bank.accountNumber}
            </span>
            <button
              type="button"
              onClick={copyNumber}
              aria-label="Copy account number"
              className="inline-flex h-7 items-center gap-1 rounded-full border border-border-default px-2.5 text-[11px] font-semibold text-primary-active transition hover:bg-primary-subtle"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-3">
          <dt className="shrink-0 text-xs text-text-secondary">Account name</dt>
          <dd className="text-right text-sm font-semibold text-text-primary">
            {bank.accountName}
          </dd>
        </div>
      </dl>

      <p
        className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${
          expired ? 'text-error-base' : 'text-text-secondary'
        }`}
      >
        <Clock3 size={13} />
        {expired
          ? 'This account has expired. Do not send money to it.'
          : `This account takes your transfer for ${countdown}`}
      </p>

      {notYet && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-error-base/20 bg-error-subtle px-3 py-3 text-sm text-error-base"
        >
          {notYet}
        </p>
      )}

      <div className="mt-5 grid gap-2">
        {/* An expired account can still have been paid in time, so checking stays on */}
        <button
          type="button"
          onClick={checkPayment}
          disabled={confirm.isPending}
          className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary-base text-sm font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {confirm.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Checking...
            </>
          ) : (
            "I've sent the money"
          )}
        </button>

        <button
          type="button"
          onClick={onStartAgain}
          disabled={confirm.isPending}
          className="h-11 rounded-full border border-border-default text-sm font-semibold text-text-primary transition hover:bg-background-card disabled:opacity-50"
        >
          {expired ? 'Get new bank details' : 'Change amount'}
        </button>
      </div>
    </section>
  );
}

// ---------- Step 3: paid ----------

function PaidScreen({
  amountKobo,
  confirmed,
}: {
  amountKobo: number;
  confirmed: ConfirmedTransfer;
}) {
  return (
    <section className="rounded-2xl border border-border-default bg-background-main px-5 py-10 text-center">
      <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary-subtle">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary-base">
          <Check className="size-5 text-text-inverse" strokeWidth={3} />
        </div>
      </div>

      <h1 className="mt-6 text-2xl font-bold text-text-primary">
        Payment received
      </h1>
      <p className="mx-auto mt-2 max-w-[300px] text-sm leading-relaxed text-text-secondary">
        Your seller has been paid {formatNaira(amountKobo)}. You can close this
        page.
      </p>

      {confirmed.receiptUrl && (
        <a
          href={confirmed.receiptUrl}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary-base px-6 text-sm font-semibold text-text-inverse transition hover:bg-primary-hover"
        >
          <Receipt size={16} />
          View receipt
        </a>
      )}
    </section>
  );
}

// ---------- Layout ----------

function MessageCard({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border-default bg-background-main px-6 py-10 text-center">
      <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary-subtle text-primary-active">
        <Receipt size={25} />
      </div>
      <h1 className="text-xl font-bold text-text-primary">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-text-secondary">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </section>
  );
}

function PayShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-background-card px-4 pt-6 pb-10 sm:pt-10">
      <div className="mx-auto w-full max-w-[460px]">
        <header className="mb-5 flex items-center justify-between">
          <img src={logo} alt="OjaHub" className="h-8 w-auto" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-text-secondary">
            <LockKeyhole size={12} />
            Secure payment
          </span>
        </header>

        {children}
      </div>
    </main>
  );
}
