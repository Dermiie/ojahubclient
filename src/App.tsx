import { RouterProvider } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import router from './routes';
import { setAuthHandlers } from './api/api';
import { authKeys } from './api/auth/authApi';
import { queryClient } from './lib/queryClient';
import { UserProvider } from './provider/user-provider';
import { Toaster } from './components/ui/sonner';
import { subscriptionKeys } from './api/subscription/subscriptionApi';
import { toast } from '@/lib/toast';

const LOGIN = '/auth/login';
const ONBOARDING_START = '/onboarding/step-one';
const CHANGE_PLAN = '/settings/billings/change-plan';

setAuthHandlers({
  onUnauthorized: () => {
    // Forget the user first,
    queryClient.setQueryData(authKeys.me, null);

    const { pathname, search } = window.location;
    if (pathname.startsWith('/auth')) return; // already there; also stops loops

    const here = pathname + search;
    router.navigate(`${LOGIN}?redirectTo=${encodeURIComponent(here)}`, {
      replace: true,
    });
  },
  onOnboardingRequired: () => {
    if (window.location.pathname.startsWith('/onboarding')) return;
    router.navigate(ONBOARDING_START, { replace: true });
  },

  onSubscriptionRequired: (code) => {
    // The plan may have ended since we last checked: refresh it, so the
    // sidebar box and the Billing page show it as ended too.
    queryClient.invalidateQueries({ queryKey: subscriptionKeys.current });

    const isExpired = code === 'SUBSCRIPTION_EXPIRED';
    toast.error(
      isExpired ? 'Your plan has ended' : 'Choose a plan to continue',
      {
        id: 'subscription-required', // one at a time, even after several clicks
        description: isExpired
          ? 'You can still view your data. Renew to make changes.'
          : 'Pick a plan to start your free trial.',
        duration: 10000,
        action: {
          label: isExpired ? 'Renew plan' : 'See plans',
          onClick: () => router.navigate(CHANGE_PLAN),
        },
      },
    );
  },
});

export default function App() {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <UserProvider>
          <RouterProvider router={router} />
        </UserProvider>
        <Toaster />
      </QueryClientProvider>
    </>
  );
}
