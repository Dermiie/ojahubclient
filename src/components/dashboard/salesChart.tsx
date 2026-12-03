import { cn } from 'cn';
import { Separator } from '@/components/ui/separator';
import { formatNaira } from '@/lib/money';

export type DailySales = {
  date: string; // ISO date, e.g. '2026-11-28'
  amountKobo: number; // total sales that day, in kobo
};

type SalesChartProps = {
  days: DailySales[]; // oldest first; the last one is today
};

// Bars shorter than this are hard to see, so they get this height instead
const MIN_BAR_PERCENT = 6;

function weekdayName(date: string, length: 'short' | 'long'): string {
  // Adding the time makes it a local date. Without it, '2026-11-28' is
  // read as UTC midnight and can show the day before in some timezones.
  const localDate = new Date(`${date}T00:00:00`);
  return localDate.toLocaleDateString('en-NG', { weekday: length });
}

/** The line under the title, e.g. "₦3,358,000 in sales • best day Saturday" */
function summaryText(days: DailySales[]): string {
  const totalKobo = days.reduce((sum, day) => sum + day.amountKobo, 0);
  if (totalKobo === 0) return 'No sales yet';

  let bestDay = days[0];
  for (const day of days) {
    if (day.amountKobo > bestDay.amountKobo) bestDay = day;
  }

  const bestDayName = weekdayName(bestDay.date, 'long');
  return `${formatNaira(totalKobo)} in sales • best day ${bestDayName}`;
}

export default function SalesChart({ days }: SalesChartProps) {
  const highestKobo = Math.max(0, ...days.map((day) => day.amountKobo));

  return (
    <section className="rounded-2xl border border-border-subtle bg-background-main p-4">
      <h2 className="text-h4-bold text-text-primary">
        Last {days.length} days
      </h2>
      <p className="mt-1 text-b2-medium text-text-tertiary">
        {summaryText(days)}
      </p>

      <ul className="mt-8 flex h-40 items-end gap-3 sm:gap-6">
        {days.map((day, index) => {
          const isToday = index === days.length - 1;
          const sharePercent =
            highestKobo === 0 ? 0 : (day.amountKobo / highestKobo) * 100;
          const heightPercent = Math.max(MIN_BAR_PERCENT, sharePercent);

          return (
            <li
              key={day.date}
              className="flex h-full flex-1 items-end justify-center"
            >
              <div
                // The height depends on the data, so it can't be a Tailwind class
                style={{ height: `${heightPercent}%` }}
                className={cn(
                  'w-full max-w-12 rounded-xl',
                  isToday
                    ? 'bg-primary-active'
                    : 'border-2 border-dashed border-border-strong',
                )}
              />
              <span className="sr-only">
                {weekdayName(day.date, 'long')}: {formatNaira(day.amountKobo)}
              </span>
            </li>
          );
        })}
      </ul>

      <Separator className="bg-border-strong" />

      <div className="mt-3 flex gap-3 sm:gap-6" aria-hidden="true">
        {days.map((day, index) => {
          const isToday = index === days.length - 1;

          return (
            <span
              key={day.date}
              className={cn(
                'flex-1 text-center',
                isToday
                  ? 'text-b1-medium font-bold text-text-primary'
                  : 'text-b1-medium text-text-tertiary',
              )}
            >
              {isToday ? 'Today' : weekdayName(day.date, 'short')}
            </span>
          );
        })}
      </div>
    </section>
  );
}
