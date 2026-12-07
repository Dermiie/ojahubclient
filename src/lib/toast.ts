import { toast } from 'sonner';
import { parseApiError } from '@/api/api';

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
 */
export function toastApiError(error: unknown, title?: string) {
  const { status, message } = parseApiError(error);
  if (status === 401) return;

  if (title) {
    toast.error(title, { id: message, description: message, duration: 6000 });
  } else {
    toast.error(message, { id: message, duration: 6000 });
  }
}
