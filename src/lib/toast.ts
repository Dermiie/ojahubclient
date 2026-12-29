import { toast } from 'sonner';
import { isSubscriptionCode, parseApiError } from '@/api/api';

export { toast };

/**
 * Shows the backend's error message as a red toast.
 * Use it in a mutation's onError:
 *
 *   saveProduct(data, { onError: (err) => toastApiError(err) });
 *
 * - 401 is skipped: the app already sends the user to the login page.
 * - The message is used as the toast id, so the same error never
 *   shows twice at the same time.
 *  * - Plan errors (SUBSCRIPTION_EXPIRED / _REQUIRED) are skipped: the app
 *   already shows a "Renew plan" toast for them.
 */
export function toastApiError(error: unknown, title?: string) {
  const { status, message, code } = parseApiError(error);
  if (status === 401 || isSubscriptionCode(code)) return;

  if (title) {
    toast.error(title, { id: message, description: message, duration: 6000 });
  } else {
    toast.error(message, { id: message, duration: 6000 });
  }
}
