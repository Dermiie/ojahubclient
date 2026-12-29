import { Clock } from 'lucide-react';
import { Link } from 'react-router';
import {
  TRIAL_DAYS,
  useSubscription,
} from '@/api/subscription/subscriptionApi';

// Where "See Plans" goes. Billing will live in Settings.
const PLANS_PAGE = '/settings';

// With this many days left (or fewer), the banner turns orange.
const URGENT_DAYS_LEFT = 2;

// The two looks of the banner: green normally, orange when the trial is almost over.
const COLORS = {
  normal: {
    banner: 'bg-primary-subtle',
    icon: 'text-text-primary',
    track: 'bg-primary-light',
    bar: 'bg-primary-base',
    button: 'bg-primary-base hover:bg-primary-hover',
  },
  urgent: {
    banner: 'bg-warning-subtle',
    icon: 'text-warning-base',
    track: 'bg-warning-light',
    bar: 'bg-warning-base',
    button: 'bg-warning-base hover:bg-warning-hover',
  },
};

/**
 * How full the progress bar is, from 0 to 100.
 * 7 days left (the whole trial) → 100. 0 days left → 0.
 */
function trialProgressPercent(daysLeft: number): number {
  const percent = (daysLeft / TRIAL_DAYS) * 100;

  if (percent > 100) return 100;
  if (percent < 0) return 0;
  return percent;
}

/** "1 day left" or "5 days left" */
function daysLeftText(daysLeft: number): string {
  if (daysLeft === 1) return '1 day left';
  return `${daysLeft} days left`;
}

/**
 * The free-trial banner at the top of the Home page.
 * Uses GET /api/subscription. Shows nothing unless the business is on a free trial.
 */
export default function TrialBanner() {
  const { data } = useSubscription();

  // Still loading, failed, or not on a free trial: show nothing
  if (!data || data.status !== 'trialing' || !data.subscription) {
    return null;
  }

  const { daysLeft } = data.subscription;
  const isUrgent = daysLeft <= URGENT_DAYS_LEFT;
  const colors = isUrgent ? COLORS.urgent : COLORS.normal;
  const progress = trialProgressPercent(daysLeft);

  return (
    <section
      className={`flex items-center gap-4 rounded-2xl px-3 py-2 ${colors.banner}`}
    >
      <Clock size={18} className={`shrink-0 ${colors.icon}`} />

      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-b2-regular text-text-primary">
          <span className="font-semibold">
            Free trial · {daysLeftText(daysLeft)}.
          </span>{' '}
          Everything is unlocked. We’ll email you before it ends.
        </p>

        {/* Progress bar: the track is the full trial, the bar is the days left */}
        <div
          role="progressbar"
          aria-label="Free trial days left"
          aria-valuemin={0}
          aria-valuemax={TRIAL_DAYS}
          aria-valuenow={daysLeft}
          className={`h-1.5 w-full max-w-[333px] overflow-hidden rounded-full ${colors.track}`}
        >
          {/* The width changes with the data, so it is set with style, not a class */}
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${colors.bar}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Link
        to={PLANS_PAGE}
        className={`flex h-10 shrink-0 items-center rounded-full px-5 text-b2-regular font-semibold text-text-inverse transition-colors ${colors.button}`}
      >
        See Plans
      </Link>
    </section>
  );
}
