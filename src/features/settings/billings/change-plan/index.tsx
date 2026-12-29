import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ChevronLeft, Clock, Lock } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { parseApiError } from '@/api/api';
import { useOnboardingState } from '@/api/onboarding/onboarding';
import {
  PLANS,
  percentLeft,
  useInitializePayment,
  useSubscription,
  type Plan,
  type PlanId,
  type SubscriptionState,
} from '@/api/subscription/subscriptionApi';
import { formatDate } from '@/lib/dateAndTime';
import { formatNaira } from '@/lib/money';
import { openPaystackPopup } from '@/lib/paystack';

interface StartedPayment {
  plan: PlanId;
  accessCode: string;
  authorizationUrl: string;
}

const PAYMENT_CALLBACK = '/payment/callback';

const PERIOD_LABELS: Record<PlanId, string> = {
  monthly: 'month',
  six_months: '6 months',
  yearly: 'year',
};

const MONTHLY_PLAN = PLANS.find((item) => item.id === 'monthly');

/** "₦4,000 a month · saves ₦12,000" */
function planNote(plan: Plan): string {
  if (plan.months === 1) return 'Pay as you go';

  const perMonth = `${formatNaira(Math.round(plan.priceKobo / plan.months))} a month`;
  const saving = MONTHLY_PLAN
    ? MONTHLY_PLAN.priceKobo * plan.months - plan.priceKobo
    : 0;

  return saving > 0 ? `${perMonth} · saves ${formatNaira(saving)}` : perMonth;
}

interface Banner {
  badge: string;
  title: string;
  text: string;
  percent: number;
}

/** What the green banner says, for each state of the plan. */
function getBanner({ status, subscription }: SubscriptionState): Banner {
  if (!subscription || status === 'none') {
    return {
      badge: 'No plan yet',
      title: 'Pick a plan to keep selling',
      text: 'Every plan has every feature.',
      percent: 0,
    };
  }

  const endsOn = formatDate(subscription.endsAt);
  const daysLeft =
    subscription.daysLeft === 1
      ? '1 day left'
      : `${subscription.daysLeft} days left`;

  if (subscription.status === 'trialing') {
    return {
      badge: `Free trial · ${daysLeft}`,
      title: `Your trial ends on ${endsOn}`,
      text: 'Nothing charged yet. Pick a plan and keep going with no break.',
      percent: percentLeft(subscription),
    };
  }

  if (subscription.status === 'active') {
    return {
      badge: `${subscription.planLabel} · ${daysLeft}`,
      title: `Your plan is active until ${endsOn}`,
      text: `You can pay for your next plan once this one ends on ${endsOn}.`,
      percent: percentLeft(subscription),
    };
  }

  return {
    badge: 'Plan ended',
    title: `Your plan ended on ${endsOn}`,
    text: 'Your records are safe. Pick a plan to start selling again.',
    percent: 0,
  };
}

const Rings = () => (
  <>
    <div className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full border border-white/10" />
    <div className="pointer-events-none absolute -top-28 -right-28 size-96 rounded-full border border-white/10" />
  </>
);

const Radio = ({ checked }: { checked: boolean }) => (
  <span
    className={cn(
      'flex size-5 shrink-0 items-center justify-center rounded-full border-2',
      checked ? 'border-primary-base' : 'border-border-strong',
    )}
  >
    {checked && <span className="size-2.5 rounded-full bg-primary-base" />}
  </span>
);

const BestValue = () => (
  <span className="rounded-full bg-primary-base px-2.5 py-0.5 text-[11px] font-semibold text-text-inverse">
    Best value
  </span>
);

export default function ChangePlans() {
  const navigate = useNavigate();
  const { data: subscriptionState, isPending, refetch } = useSubscription();
  const { data: onboarding } = useOnboardingState();
  const {
    mutate: initializePayment,
    isPending: isStarting,
    error: startError,
    reset: clearStartError,
  } = useInitializePayment();

  const [selected, setSelected] = useState<PlanId>('yearly');
  const [isPaystackOpen, setIsPaystackOpen] = useState(false);
  const [startedPayment, setStartedPayment] = useState<StartedPayment | null>(
    null,
  );
  const [payError, setPayError] = useState<string | null>(null);

  const businessName = onboarding?.business?.name ?? 'your business';
  const plan = PLANS.find((item) => item.id === selected) ?? PLANS[0];

  // A failed request first, then a closed or broken Paystack window.
  const errorMessage = startError
    ? parseApiError(startError).message
    : payError;

  if (!subscriptionState) {
    if (isPending) {
      return (
        <div
          aria-busy="true"
          aria-label="Loading plans"
          className="h-96 animate-pulse rounded-3xl bg-background-card"
        />
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-2xl border border-border-subtle p-4"
      >
        <p className="text-text-secondary">We couldn't load your plan.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const banner = getBanner(subscriptionState);

  // The backend refuses a payment while a paid plan is still running.
  const isLocked = subscriptionState.subscription?.status === 'active';
  const lockedUntil = subscriptionState.subscription
    ? formatDate(subscriptionState.subscription.endsAt)
    : '';

  const isBusy = isStarting || isPaystackOpen;

  function showPaystack(payment: StartedPayment) {
    clearStartError();
    setPayError(null);
    setIsPaystackOpen(true);

    openPaystackPopup(payment.accessCode, {
      onSuccess: (reference) => {
        setStartedPayment(null);
        // Paid. The callback page asks the backend to confirm it.
        navigate(
          `${PAYMENT_CALLBACK}?reference=${encodeURIComponent(reference)}`,
          { replace: true },
        );
      },
      onCancel: () => {
        // Keep startedPayment, so the next tap reopens the same payment.
        setIsPaystackOpen(false);
        setPayError(
          'You closed the payment window. Tap the pay button to continue.',
        );
      },
      onError: () => {
        // The popup could not load: open Paystack's full payment page instead.
        window.location.assign(payment.authorizationUrl);
      },
    });
  }

  const handlePay = () => {
    if (isLocked || isBusy) return;

    if (startedPayment && startedPayment.plan === selected) {
      showPaystack(startedPayment);
      return;
    }

    initializePayment(selected, {
      onSuccess: (payment) => {
        const started: StartedPayment = {
          plan: selected,
          accessCode: payment.accessCode,
          authorizationUrl: payment.authorizationUrl,
        };
        setStartedPayment(started);
        showPaystack(started);
      },
    });
  };

  const handleLater = () => navigate(-1);

  const payLabel = isLocked
    ? `You can pay from ${lockedUntil}`
    : isBusy
      ? 'Opening Paystack...'
      : `Pay ${formatNaira(plan.priceKobo)} for ${plan.label}`;

  return (
    <div className="flex flex-col gap-6">
      {/* header */}
      <div className="flex items-center gap-3 lg:gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div>
          <p className="text-xs text-text-secondary lg:text-sm">
            Billing and plan
          </p>
          <h1 className="text-[24px] leading-tight font-bold lg:text-3xl lg:font-semibold">
            Keep {businessName} selling
          </h1>
        </div>
      </div>

      {/* banner */}
      <div className="relative overflow-hidden rounded-3xl bg-primary-active p-5 text-white lg:p-6">
        <Rings />
        <div className="relative space-y-3">
          <span className="flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs">
            <Clock className="size-3" />
            {banner.badge}
          </span>
          <h2 className="text-2xl leading-snug font-semibold">
            {banner.title}
          </h2>
          <p className="text-sm text-white/80">{banner.text}</p>
          <div className="h-1.5 w-full rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-secondary-base"
              style={{ width: `${banner.percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* plan options */}
      <div className="space-y-3">
        <div className="space-y-1">
          <h3 className="font-semibold">Choose how to pay</h3>
          <p className="hidden text-sm text-text-secondary lg:block">
            Every plan has every feature. You keep everything you have set up.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Plans"
          className="space-y-3 lg:grid lg:grid-cols-3 lg:gap-4 lg:space-y-0"
        >
          {PLANS.map((p) => {
            const active = p.id === selected;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={isBusy}
                onClick={() => setSelected(p.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors',
                  'lg:flex-col lg:items-stretch lg:p-5',
                  active
                    ? 'border-primary-base bg-primary-subtle'
                    : 'border-border-default hover:border-border-strong',
                )}
              >
                <Radio checked={active} />
                <div className="min-w-0 flex-1 lg:space-y-3">
                  <div className="flex items-center gap-2 lg:justify-between">
                    <span className="font-semibold">{p.label}</span>
                    {p.id === 'yearly' && <BestValue />}
                  </div>
                  <p className="hidden text-3xl font-semibold lg:block">
                    {formatNaira(p.priceKobo)}
                    <span className="ml-1 text-sm font-normal text-text-secondary">
                      / {PERIOD_LABELS[p.id]}
                    </span>
                  </p>
                  <p className="text-xs text-text-secondary">{planNote(p)}</p>
                </div>
                <span className="text-lg font-semibold lg:hidden">
                  {formatNaira(p.priceKobo)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 px-3 py-2 text-b2-medium text-destructive"
        >
          {errorMessage}
        </p>
      )}

      {/* action bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:rounded-2xl lg:bg-background-card lg:px-5 lg:py-4">
        <p className="flex items-center justify-center gap-1.5 text-xs text-text-secondary lg:justify-start">
          <Lock className="size-3" />
          Pay by card or bank transfer, handled securely by Paystack.
        </p>

        <div className="flex flex-col gap-3 lg:flex-row-reverse lg:items-center lg:gap-5">
          <button
            type="button"
            onClick={handlePay}
            disabled={isLocked || isBusy}
            className="rounded-full bg-primary-base px-6 py-3.5 text-sm font-semibold text-text-inverse transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 lg:py-3"
          >
            {payLabel}
          </button>
          <button
            type="button"
            onClick={handleLater}
            className="rounded-full border border-border-default py-3.5 text-sm font-semibold lg:border-0 lg:py-0"
          >
            {isLocked ? 'Back' : 'Remind me later'}
          </button>
        </div>
      </div>
    </div>
  );
}
