import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Check, Lock, MonitorSmartphone } from 'lucide-react';
import { cn } from 'cn';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { parseApiError } from '@/api/api';
import { useLogout, useLogoutAll, useMe } from '@/api/auth/authApi';
import { useOnboardingState } from '@/api/onboarding/onboarding';
import { toast } from '@/lib/toast';

const LOGIN = '/auth/login';

const CHANGE_PASSWORD = '/settings/account-security/change-password';

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';

/** "owner" → "Owner" */
const roleLabel = (role: string) =>
  role ? role[0].toUpperCase() + role.slice(1) : '';

const cardClass = 'rounded-2xl border border-border-subtle bg-background-main';

const pillButton =
  'shrink-0 rounded-full border border-border-default bg-background-main px-4 py-2 text-sm font-bold text-text-primary transition-colors ' +
  'hover:bg-background-card disabled:cursor-not-allowed disabled:opacity-50 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-base';

const logoutButton =
  'rounded-full border border-error-base bg-background-main py-3 font-bold text-error-base transition-colors ' +
  'hover:bg-error-subtle disabled:opacity-50 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-error-base';

/* ---------- Small pieces ---------- */

const VerifiedBadge = ({ className }: { className?: string }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-primary-base',
      className,
    )}
  >
    <Check className="size-3" strokeWidth={3} />
    Email verified
  </span>
);

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-border-subtle px-4 py-3 last:border-b-0 md:px-0 md:py-2.5 md:last:pb-0">
      <p className="text-xs text-text-secondary">{label}</p>
      <p className="font-semibold break-all text-text-primary md:text-sm">
        {value}
      </p>
    </div>
  );
}

function SecurityRow({
  icon,
  title,
  subtitle,
  action,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5 last:border-b-0 md:px-0 md:py-2.5 md:last:pb-0">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-subtle text-primary-base md:size-8">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-text-primary md:text-sm">{title}</p>
        <p className="text-xs text-text-secondary">{subtitle}</p>
      </div>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={pillButton}
      >
        {action}
      </button>
    </div>
  );
}

/* ---------- Page ---------- */

export default function AccountSecurity() {
  const navigate = useNavigate();
  const { data: user } = useMe();
  const { data: onboarding } = useOnboardingState();
  const { mutate: logOut, isPending: isLoggingOut } = useLogout();
  const { mutate: logOutAll, isPending: isLoggingOutAll } = useLogoutAll();
  const [confirmOpen, setConfirmOpen] = useState(false);

  // The dashboard guard only lets logged-in users in, so this is brief.
  if (!user) return null;

  const businessName = onboarding?.business?.name;
  const subtitle = [roleLabel(user.role), businessName]
    .filter(Boolean)
    .join(' · ');

  const handleLogout = () => {
    // onSettled: the session is cleared even if the request fails.
    logOut(undefined, {
      onSettled: () => {
        toast.success("You've logged out", {
          description: 'See you again soon.',
        });
        navigate(LOGIN, { replace: true });
      },
    });
  };

  const handleLogoutAll = () => {
    logOutAll(undefined, {
      onSuccess: () => {
        toast.success('Logged out on all devices', {
          description: 'Log in again to continue.',
        });
        navigate(LOGIN, { replace: true });
      },
      onError: (err) => {
        setConfirmOpen(false);
        toast.error(parseApiError(err).message);
      },
    });
  };

  const details = (
    <>
      <DetailRow label="Full name" value={user.name} />
      {user.phone && <DetailRow label="Phone number" value={user.phone} />}
      <DetailRow label="Email" value={user.email} />
    </>
  );

  const security = (
    <>
      <SecurityRow
        icon={<Lock className="size-4 md:size-5" />}
        title="Password"
        subtitle="We'll email you a code to confirm it's you"
        action="Change password"
        onClick={() => navigate(CHANGE_PASSWORD)}
      />
      <SecurityRow
        icon={<MonitorSmartphone className="size-4 md:size-5" />}
        title="Logged-in devices"
        subtitle="Log out on every phone and computer, this one too"
        action="Log out all"
        onClick={() => setConfirmOpen(true)}
        disabled={isLoggingOutAll}
      />
    </>
  );

  return (
    <div>
      {/* ================= MOBILE ================= */}
      <div className="flex min-h-[75vh] flex-col gap-4 md:hidden">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-base text-lg font-bold text-text-inverse"
          >
            {initials(user.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[17px] font-bold text-text-primary">
              {user.name}
            </h2>
            <p className="truncate text-[13px] text-text-secondary">
              {subtitle}
            </p>
            {user.emailVerified && <VerifiedBadge className="mt-0.5 px-0" />}
          </div>
        </div>

        <section className={cn(cardClass, 'overflow-hidden')}>
          {details}
        </section>

        <section className={cn(cardClass, 'overflow-hidden')}>
          {security}
        </section>

        <p className="text-center text-xs text-text-tertiary">
          Editing your details is coming soon.
        </p>

        {/* Log out pinned to the bottom */}
        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={cn(logoutButton, 'w-full text-[15px]')}
          >
            {isLoggingOut ? 'Logging out...' : 'Log out'}
          </button>
        </div>
      </div>

      {/* ================= DESKTOP ================= */}
      <div className="hidden items-start gap-5 md:grid md:grid-cols-[1fr_2fr]">
        {/* Profile card */}
        <section className="flex flex-col items-center rounded-2xl bg-secondary-light p-5 text-center">
          <div
            aria-hidden="true"
            className="grid size-17.75 place-items-center rounded-full border-2 border-white bg-primary-base text-[25px] font-bold text-text-inverse shadow-sm"
          >
            {initials(user.name)}
          </div>
          <h2 className="mt-3 text-[17px] font-bold text-text-primary">
            {user.name}
          </h2>
          <p className="text-xs text-text-secondary">{subtitle}</p>
          {user.emailVerified && (
            <VerifiedBadge className="mt-3 bg-background-main px-2.5 py-1" />
          )}
        </section>

        {/* Right column */}
        <div className="grid gap-4">
          <section className={cn(cardClass, 'p-4')}>
            <h2 className="font-bold text-text-primary">Your details</h2>
            <p className="text-xs text-text-tertiary">
              Editing your details is coming soon.
            </p>
            <div className="mt-2">{details}</div>
          </section>

          <section className={cn(cardClass, 'p-4')}>
            <h2 className="font-bold text-text-primary">Security</h2>
            <div className="mt-2">{security}</div>
          </section>

          <div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className={cn(logoutButton, 'w-31.25 px-2.5 text-sm')}
            >
              {isLoggingOut ? 'Logging out...' : 'Log out'}
            </button>
          </div>
        </div>
      </div>

      {/* Confirm before logging out everywhere */}
      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => !isLoggingOutAll && setConfirmOpen(open)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Log out on all devices?</AlertDialogTitle>
            <AlertDialogDescription>
              Every phone and computer using your account will be logged out,
              this one too. You will need to log in again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="rounded-full"
              disabled={isLoggingOutAll}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="rounded-full"
              onClick={handleLogoutAll}
              disabled={isLoggingOutAll}
            >
              {isLoggingOutAll ? 'Logging out...' : 'Log out all'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
