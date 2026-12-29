import { Link } from 'react-router';
import { CalendarDays } from 'lucide-react';
import { cn } from 'cn';
import {
  percentLeft,
  useSubscription,
  type Subscription,
} from '@/api/subscription/subscriptionApi';

const BILLING = '/settings/billings';
const CHANGE_PLAN = '/settings/billings/change-plan';

// The box turns orange when this many days are left, or fewer.
const URGENT_DAYS = { trialing: 2, active: 7 };

// The three looks of the box
const COLORS = {
  normal: {
    box: 'bg-secondary-light',
    accent: 'text-secondary-active',
    track: 'bg-secondary-active/20',
    bar: 'bg-secondary-active',
  },
  urgent: {
    box: 'bg-warning-subtle',
    accent: 'text-warning-base',
    track: 'bg-warning-light',
    bar: 'bg-warning-base',
  },
  expired: {
    box: 'bg-error-subtle',
    accent: 'text-error-base',
    track: 'bg-error-light',
    bar: 'bg-error-base',
  },
};

/** What the box says and where its link goes, for each state of the plan. */
function getContent(subscription: Subscription) {
  const { status, planLabel, daysLeft } = subscription;
  const daysText = daysLeft === 1 ? '1 day left' : `${daysLeft} days left`;

  if (status === 'expired') {
    return {
      title: `${planLabel} plan`,
      days: 'Ended',
      link: 'Renew plan',
      to: CHANGE_PLAN,
      colors: COLORS.expired,
      percent: 0,
    };
  }

  const isUrgent = daysLeft <= URGENT_DAYS[status];

  return {
    title: status === 'trialing' ? 'Free trial' : `${planLabel} plan`,
    days: daysText,
    // A trial user picks a plan; a paid user goes to the billing page
    link: status === 'trialing' ? 'See plans' : 'Manage plan',
    to: status === 'trialing' ? CHANGE_PLAN : BILLING,
    colors: isUrgent ? COLORS.urgent : COLORS.normal,
    percent: percentLeft(subscription),
  };
}

/**
 * The plan box at the bottom of the desktop sidebar.
 * Uses GET /api/subscription (the same data as the Billing page).
 */
export default function SidebarPlan() {
  const { data, isPending } = useSubscription();

  // Keep the space while loading, so the box doesn't jump in
  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className="mt-auto h-21 w-full shrink-0 animate-pulse rounded-xl bg-secondary-light"
      />
    );
  }

  // Failed, or no plan chosen yet: show nothing
  if (!data?.subscription) return null;

  const { title, days, link, to, colors, percent } = getContent(
    data.subscription,
  );

  return (
    <div
      className={cn(
        'mt-auto flex w-full shrink-0 flex-col gap-3 rounded-xl px-2.5 py-3 shorter:gap-2 shorter:py-2',
        colors.box,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <CalendarDays size={16} className={cn('shrink-0', colors.accent)} />
          <span className="truncate text-sm font-semibold text-text-primary">
            {title}
          </span>
        </div>

        <span className={cn('shrink-0 text-xs font-semibold', colors.accent)}>
          {days}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Time left on your plan"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className={cn(
          'h-1.25 w-full overflow-hidden rounded-full shortest:hidden',
          colors.track,
        )}
      >
        {/* The width changes with the data, so it is set with style */}
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500',
            colors.bar,
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      <Link
        to={to}
        className={cn(
          'w-fit text-xs font-semibold hover:underline',
          colors.accent,
        )}
      >
        {link}
      </Link>
    </div>
  );
}
