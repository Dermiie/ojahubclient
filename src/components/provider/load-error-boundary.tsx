import { useRevalidator, useRouteError } from 'react-router';
import axios from 'axios';
import { CloudOff, RefreshCw } from 'lucide-react';
import { cn } from 'cn';
import { parseApiError } from '@/api/api';
import { Button } from '@/components/ui/button';
import ErrorBoundary from './error-boundary';

/**
 * A request that may work if tried again: no connection or timeout (0),
 * too many requests (429) or a server error (5xx).
 * Same rule as the query client's automatic retry (lib/queryClient.ts).
 */
function isTemporaryApiError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false; // a code bug, not the network
  const status = error.response?.status ?? 0;
  return status === 0 || status === 429 || status >= 500;
}

/**
 * Error screen for the dashboard routes.
 *
 * Before any dashboard page opens, protectedLoader loads the user and
 * their onboarding state. If the server is down, slow or unreachable,
 * this shows a "Try again" screen instead of "Unexpected Error".
 * Anything else (a real bug) still goes to the normal error page.
 */
export default function LoadErrorBoundary() {
  const error = useRouteError();
  const revalidator = useRevalidator();

  if (!isTemporaryApiError(error)) return <ErrorBoundary />;

  const { message } = parseApiError(error);
  const isRetrying = revalidator.state === 'loading';

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background-main px-6 text-center">
      <span
        aria-hidden="true"
        className="grid size-14 place-items-center rounded-full bg-primary-subtle text-primary-base"
      >
        <CloudOff className="size-6" />
      </span>

      <div className="space-y-1">
        <h1 className="text-xl font-bold text-text-primary">
          We couldn't load your business
        </h1>
        <p role="alert" className="max-w-sm text-sm text-text-secondary">
          {message}
        </p>
      </div>

      {/* Runs protectedLoader again; the failed requests are sent again */}
      <Button
        onClick={() => revalidator.revalidate()}
        disabled={isRetrying}
        className="h-11 rounded-full px-6"
      >
        <RefreshCw className={cn('size-4', isRetrying && 'animate-spin')} />
        {isRetrying ? 'Trying again...' : 'Try again'}
      </Button>

      <p className="text-xs text-text-tertiary">
        Your data is safe. This is usually a short connection problem.
      </p>
    </main>
  );
}
