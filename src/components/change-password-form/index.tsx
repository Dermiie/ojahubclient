import { useEffect, useState, type ComponentProps } from 'react';
import { useNavigate } from 'react-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { Check, Eye, EyeOff, MailCheck } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { parseApiError } from '@/api/api';
import {
  useChangePassword,
  useForgotPassword,
  useMe,
} from '@/api/auth/authApi';
import { changePasswordSchema } from '@/lib/validations';
import { toast } from '@/lib/toast';

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

// The backend only sends a new code every 60 seconds
const RESEND_SECONDS = 60;

const LOGIN = '/auth/login';

/** "adaeze@example.com" → "a•••@example.com" */
function maskEmail(email: string): string {
  const [name, domain] = email.split('@');
  if (!name || !domain) return email;
  return `${name[0]}•••@${domain}`;
}

const inputClass =
  'h-12 w-full rounded-xl border border-border-default bg-background-main px-4 pr-11 text-sm outline-none ' +
  'focus:border-primary-base focus:ring-1 focus:ring-primary-base aria-invalid:border-error-base';

const PasswordInput = (props: Omit<ComponentProps<'input'>, 'type'>) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={inputClass}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-text-tertiary hover:text-text-secondary"
      >
        {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  );
};

const Rule = ({ ok, label }: { ok: boolean; label: string }) => (
  <span
    className={cn(
      'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs',
      ok
        ? 'bg-primary-subtle text-primary-base'
        : 'bg-background-card text-text-secondary',
    )}
  >
    <Check className="size-3" />
    {label}
  </span>
);

/** Same rules as strongPasswordSchema, shown as ticks while typing. */
function passwordRules(password: string) {
  return [
    {
      label: '8-16 characters',
      ok: password.length >= 8 && password.length <= 16,
    },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', ok: /[a-z]/.test(password) },
    { label: 'A number', ok: /\d/.test(password) },
    { label: 'Special character', ok: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ];
}

/**
 * Change password while logged in.
 * There is no "change password" route, so this uses the forgot-password
 * routes: 1. email a 6-digit code, 2. send the code with the new password.
 * The backend then logs out every device, this one too.
 */
export default function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const navigate = useNavigate();
  const { data: user } = useMe();
  const email = user?.email ?? '';

  const { mutate: sendCode, isPending: isSending } = useForgotPassword();
  const { mutate: changePassword, isPending: isSaving } = useChangePassword();

  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [sendError, setSendError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
    defaultValues: { otp: '', newPassword: '', confirmPassword: '' },
  });

  const newPassword = useWatch({ control, name: 'newPassword' });

  // Count down one second at a time until "Send a new code" is allowed
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendCode = () => {
    setSendError(null);

    sendCode(
      { email },
      {
        onSuccess: () => {
          setCodeSent(true);
          setCountdown(RESEND_SECONDS);
          toast.success('Code sent', {
            description: `Check ${maskEmail(email)}`,
          });
        },
        onError: (err) => setSendError(parseApiError(err).message),
      },
    );
  };

  const onSubmit = ({ otp, newPassword }: ChangePasswordValues) => {
    clearErrors('root');

    changePassword(
      { email, otp, newPassword },
      {
        onSuccess: () => {
          toast.success('Password changed', {
            description: 'Log in with your new password.',
          });
          navigate(LOGIN, { replace: true });
        },
        onError: (err) => {
          const { message, fieldErrors } = parseApiError(err);

          // 400 validation errors from the backend
          if (fieldErrors.otp) {
            setError('otp', { type: 'server', message: fieldErrors.otp });
            return;
          }
          if (fieldErrors.newPassword) {
            setError('newPassword', {
              type: 'server',
              message: fieldErrors.newPassword,
            });
            return;
          }

          // Wrong, expired or too many tries → under the code
          if (/code|attempts/i.test(message)) {
            setError('otp', { type: 'server', message });
            return;
          }

          // e.g. "must be different from your current password"
          if (/password/i.test(message)) {
            setError('newPassword', { type: 'server', message });
            return;
          }

          // 500, network → banner
          setError('root.server', { type: 'server', message });
        },
      },
    );
  };

  // ---------- Step 1: send the code ----------

  if (!codeSent) {
    return (
      <div className="space-y-4 w-full items-center">
        <div className="flex gap-3 rounded-2xl bg-primary-subtle p-4">
          <MailCheck className="size-5 shrink-0 text-primary-base" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-text-primary">
              We'll email you a 6-digit code
            </p>
            <p className="text-text-secondary">
              It goes to <strong>{maskEmail(email)}</strong> and proves it's
              you. After the change, every device is logged out, this one too.
            </p>
          </div>
        </div>

        {sendError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-3 py-2 text-b2-medium text-destructive"
          >
            {sendError}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onDone}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSendCode}
            disabled={isSending || !email}
            className="h-10 rounded-full px-5"
          >
            {isSending ? 'Sending...' : 'Send code'}
          </Button>
        </div>
      </div>
    );
  }

  // ---------- Step 2: code and new password ----------

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Controller
        control={control}
        name="otp"
        render={({ field, fieldState }) => (
          <Field data-invalid={!!fieldState.error}>
            <FieldLabel htmlFor="otp">Code from your email</FieldLabel>
            <p className="text-xs text-text-secondary">
              Sent to {maskEmail(email)}. Check your spam folder too.
            </p>
            <InputOTP
              id="otp"
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={!!fieldState.error}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    aria-invalid={!!fieldState.error}
                    className="size-11 text-base"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <FieldError errors={[fieldState.error]} />
            <p className="text-xs text-text-secondary">
              Didn't get it?{' '}
              {countdown > 0 ? (
                <span>Send a new code in {countdown}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={isSending}
                  className="font-semibold text-primary-base disabled:opacity-50"
                >
                  {isSending ? 'Sending...' : 'Send a new code'}
                </button>
              )}
            </p>
          </Field>
        )}
      />

      <Field data-invalid={!!errors.newPassword}>
        <FieldLabel htmlFor="new-password">New password</FieldLabel>
        <PasswordInput
          id="new-password"
          autoComplete="new-password"
          maxLength={16}
          aria-invalid={!!errors.newPassword}
          {...register('newPassword')}
        />
        <div className="flex flex-wrap gap-2 pt-1">
          {passwordRules(newPassword).map((rule) => (
            <Rule key={rule.label} ok={rule.ok} label={rule.label} />
          ))}
        </div>
        <FieldError errors={[errors.newPassword]} />
      </Field>

      <Field data-invalid={!!errors.confirmPassword}>
        <FieldLabel htmlFor="confirm-password">Confirm new password</FieldLabel>
        <PasswordInput
          id="confirm-password"
          autoComplete="new-password"
          placeholder="Type it again"
          aria-invalid={!!errors.confirmPassword}
          {...register('confirmPassword')}
        />
        <FieldError errors={[errors.confirmPassword]} />
      </Field>

      {errors.root?.server && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 px-3 py-2 text-b2-medium text-destructive"
        >
          {errors.root.server.message}
        </p>
      )}

      {sendError && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 px-3 py-2 text-b2-medium text-destructive"
        >
          {sendError}
        </p>
      )}

      <p className="text-xs text-text-tertiary">
        After the change, every device is logged out, this one too.
      </p>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onDone}
          disabled={isSaving}
          className="h-10 rounded-full px-5"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="h-10 rounded-full px-5"
        >
          {isSaving ? 'Saving...' : 'Update password'}
        </Button>
      </div>
    </form>
  );
}
