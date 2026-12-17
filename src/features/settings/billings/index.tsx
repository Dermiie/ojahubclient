import { Link } from 'react-router';
import { Lock, ReceiptText } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import {
  FREE_TRIAL_PLAN_ID,
  PLANS,
  percentLeft,
  useSubscription,
  type Subscription,
  type SubscriptionStatus,
} from '@/api/subscription/subscriptionApi';
import { formatDate } from '@/lib/dateAndTime';
import { formatNaira } from '@/lib/money';

const CHANGE_PLAN = '/settings/billings/change-plan';

const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  trialing: 'Free trial',
  active: 'Active',
  expired: 'Expired',
};

const DATE_LABELS: Record<SubscriptionStatus, string> = {
  trialing: 'Trial ends',
  active: 'Ends on',
  expired: 'Ended on',
};

/** "₦48,000/year", or "Free" for the trial */
function priceText(subscription: Subscription): string {
  if (subscription.plan === FREE_TRIAL_PLAN_ID) return 'Free';

  const plan = PLANS.find((item) => item.id === subscription.plan);
  const period =
    plan?.months === 12
      ? 'year'
      : plan?.months === 1
        ? 'month'
        : `${plan?.months} months`;

  return `${formatNaira(subscription.priceKobo)}/${period}`;
}

function daysLeftText(subscription: Subscription): string {
  if (subscription.status === 'expired') return 'Ended';
  if (subscription.daysLeft === 1) return '1 day left';
  return `${subscription.daysLeft} days left`;
}

const Rings = () => (
  <>
    <div className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full border border-white/10" />
    <div className="pointer-events-none absolute -top-28 -right-28 size-96 rounded-full border border-white/10" />
  </>
);

const StatusBadge = ({ status }: { status: SubscriptionStatus }) => (
  <span
    className={cn(
      'flex items-center gap-2 rounded-full px-3 py-1 text-sm',
      status === 'expired'
        ? 'bg-error-light text-error-base'
        : 'bg-white/20 text-white',
    )}
  >
    <span className="size-1.5 rounded-full bg-current" />
    {STATUS_LABELS[status]}
  </span>
);

const linkClass =
  'rounded-full px-5 py-3 text-center text-sm font-semibold transition-colors lg:py-2';

function PlanActions() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:flex">
      <Link
        to={CHANGE_PLAN}
        className={cn(
          linkClass,
          'bg-white text-primary-active hover:bg-white/90',
        )}
      >
        Change plan
      </Link>
      <Link
        to={CHANGE_PLAN}
        className={cn(linkClass, 'border border-white/60 hover:bg-white/10')}
      >
        Renew plan
      </Link>
    </div>
  );
}

function PlanCard({ subscription }: { subscription: Subscription | null }) {
  // No plan chosen yet (should not happen after onboarding)
  if (!subscription) {
    return (
      <div className="relative space-y-4 overflow-hidden rounded-3xl bg-primary-active p-5 text-white lg:h-85 lg:w-145 lg:rounded-[33px] lg:p-10">
        <Rings />
        <div className="relative space-y-4">
          <p className="text-sm text-white/70">Current plan</p>
          <h3 className="text-2xl font-semibold">No plan yet</h3>
          <p className="text-sm text-white/80">Pick a plan to start selling.</p>
          <PlanActions />
        </div>
      </div>
    );
  }

  const { status } = subscription;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-primary-active p-5 text-white lg:h-85 lg:w-145 lg:shrink-0 lg:rounded-[33px] lg:p-10">
      <Rings />
      <div className="relative flex h-full flex-col justify-between gap-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-white/70">Current plan</p>
            <h3 className="text-3xl font-semibold lg:text-2xl">
              {subscription.planLabel}
            </h3>
          </div>
          <StatusBadge status={status} />
        </div>

        <div className="flex gap-16">
          <div>
            <p className="text-sm text-white/70">Price</p>
            <p className="text-xl font-semibold">{priceText(subscription)}</p>
          </div>
          <div>
            <p className="text-sm text-white/70">{DATE_LABELS[status]}</p>
            <p className="text-xl font-semibold">
              {formatDate(subscription.endsAt)}
            </p>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-white/70">Time remaining</span>
            <span className="font-semibold">{daysLeftText(subscription)}</span>
          </div>
          <div
            role="progressbar"
            aria-label="Time remaining"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentLeft(subscription)}
            className="h-2 w-full rounded-full bg-white/25"
          >
            <div
              className="h-full rounded-full bg-white/80"
              style={{ width: `${percentLeft(subscription)}%` }}
            />
          </div>
        </div>

        <PlanActions />
      </div>
    </div>
  );
}

/** The backend has no payment history route yet. */
function PaymentHistory() {
  return (
    <div className="lg:w-170 lg:rounded-[28px] lg:border lg:border-background-muted lg:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Payment history</h3>
        <p className="hidden items-center gap-1.5 text-xs text-text-secondary lg:flex">
          <Lock className="size-3" /> Handled by Paystack
        </p>
      </div>

      <div className="flex flex-col items-center gap-2 rounded-2xl bg-background-card px-4 py-10 text-center">
        <ReceiptText className="size-6 text-text-tertiary" />
        <p className="font-semibold">Payment history is coming soon</p>
        <p className="text-sm text-text-secondary">
          Paystack emails you a receipt after every payment.
        </p>
      </div>

      <p className="flex items-center justify-center gap-1.5 pt-6 text-xs text-text-secondary lg:hidden">
        <Lock className="size-3" />
        Payments handled securely by Paystack
      </p>
    </div>
  );
}

export default function Billings() {
  const { data, isPending, refetch } = useSubscription();

  if (!data) {
    if (isPending) {
      return (
        <div
          aria-busy="true"
          aria-label="Loading your plan"
          className="h-85 animate-pulse rounded-3xl bg-background-card lg:w-145"
        />
      );
    }

    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-2xl border border-border-subtle p-4 lg:w-145"
      >
        <p className="text-text-secondary">We couldn't load your plan.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:gap-6">
      <PlanCard subscription={data.subscription} />
      <PaymentHistory />
    </div>
  );
}
