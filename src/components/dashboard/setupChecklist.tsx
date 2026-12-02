import { Check, ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

export type SetupTask = {
  label: string;
  done: boolean;
  href: string; // where the task is done, e.g. '/products'
};

type SetupChecklistProps = {
  tasks: SetupTask[];
  timeLeft?: string; // e.g. 'About 5 minutes to go'
};

// Progress ring size. The circle's length is used to draw the green arc.
const RADIUS = 12;
const CIRCLE_LENGTH = 2 * Math.PI * RADIUS;

export default function SetupChecklist({
  tasks,
  timeLeft,
}: SetupChecklistProps) {
  const doneCount = tasks.filter((task) => task.done).length;
  const progress = tasks.length === 0 ? 0 : doneCount / tasks.length;

  return (
    <section className="rounded-3xl border border-border-subtle bg-background-main p-4">
      <div className="flex items-center gap-4">
        {/* Progress ring: grey track with a green arc on top */}
        <div className="relative size-16 shrink-0">
          <svg viewBox="0 0 36 36" className="size-full -rotate-90">
            <circle
              cx="18"
              cy="18"
              r={RADIUS}
              fill="none"
              strokeWidth="3"
              className="stroke-background-card"
            />
            <circle
              cx="18"
              cy="18"
              r={RADIUS}
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={CIRCLE_LENGTH}
              strokeDashoffset={CIRCLE_LENGTH * (1 - progress)}
              className="stroke-primary-active transition-[stroke-dashoffset]"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-b2-medium text-text-primary">
            {doneCount}/{tasks.length}
          </span>
        </div>

        <div>
          <h2 className="text-h5-semibold text-text-primary">
            Finish setting up
          </h2>
          {timeLeft && (
            <p className="text-b1-medium text-text-tertiary">{timeLeft}</p>
          )}
        </div>
      </div>

      <ul className="mt-2 space-y-1">
        {tasks.map((task) => (
          <li key={task.label}>
            {task.done ? (
              <div className="flex items-center gap-2 py-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-active text-text-inverse">
                  <Check className="size-4" strokeWidth={3} />
                </span>
                <span className="text-h5jhjjjjjj-medium text-text-tertiary line-through">
                  {task.label}
                </span>
              </div>
            ) : (
              <Link
                to={task.href}
                className="flex items-center gap-2 rounded-xl py-2 transition-colors hover:bg-background-card"
              >
                <span className="size-5 shrink-0 rounded-full border-2 border-dashed border-border-strong" />
                <span className="flex-1 text-b1-medium text-text-primary">
                  {task.label}
                </span>
                <ChevronRight className="size-5 text-text-tertiary" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
