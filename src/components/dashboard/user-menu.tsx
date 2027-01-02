import { useNavigate } from 'react-router';
import {
  ChevronDown,
  CircleQuestionMark,
  CloudOff,
  CreditCard,
  Pencil,
  RefreshCw,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import { cn } from 'cn';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLogout } from '@/api/auth/authApi';
import { useOnboardingState } from '@/api/onboarding/onboarding';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { getInitials } from '@/lib/utils';
import { toast } from '@/lib/toast';
import { useUser } from '@/provider/user-context';

const LOGIN = '/auth/login';
const APP_VERSION = 'OjaHub v1.0';

const LINKS: { label: string; icon: LucideIcon; to: string }[] = [
  {
    label: 'Customize profile',
    icon: Pencil,
    to: '/settings/account-security',
  },
  { label: 'Subscription', icon: CreditCard, to: '/settings/billings' },
  { label: 'Help and Support', icon: CircleQuestionMark, to: '/support' },
];

/** "owner" → "Owner" */
const roleLabel = (role?: string) =>
  role ? role[0].toUpperCase() + role.slice(1) : '';

const rowClass =
  'px-1 py-5 text-base font-semibold text-text-primary data-highlighted:text-primary-base';

function MenuLink({ label, icon: Icon, to }: (typeof LINKS)[number]) {
  const navigate = useNavigate();
  return (
    <DropdownMenuItem onClick={() => navigate(to)} className={rowClass}>
      <Icon className="size-5 shrink-0" strokeWidth={1.8} />
      {label}
    </DropdownMenuItem>
  );
}

/**
 * The avatar button at the top right of the desktop navbar, and its menu:
 * profile, subscription, sync status, settings and log out.
 */
export default function UserMenu() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { data: onboarding } = useOnboardingState();
  const isOnline = useOnlineStatus();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const name = user?.name ?? '';
  const initials = getInitials(name);
  const businessName = onboarding?.business?.name ?? '';
  const subtitle = [roleLabel(user?.role), businessName]
    .filter(Boolean)
    .join(' · ');

  const handleLogout = () => {
    // onSettled: the session is cleared even if the request fails
    logout(undefined, {
      onSettled: () => {
        toast.success("You've logged out", {
          description: 'See you again soon.',
        });
        navigate(LOGIN, { replace: true });
      },
    });
  };

  return (
    <DropdownMenu>
      {/* Trigger: the avatar, name and business already in the navbar */}
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="group flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary-base sm:gap-3"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-text-primary text-sm font-semibold text-text-inverse sm:h-10 sm:w-10">
          {initials}
        </span>

        <span className="hidden flex-col items-start md:flex">
          <span className="text-sm font-semibold text-text-primary">
            {name}
          </span>
          <span className="text-xs text-text-secondary">{businessName}</span>
        </span>

        <ChevronDown
          size={18}
          className="hidden text-icon-grey transition-transform group-data-popup-open:rotate-180 md:block"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-82 p-4">
        {/* Profile header */}
        <div className="flex flex-col items-center rounded-[20px] bg-primary-subtle px-4 py-5 text-center">
          <span className="relative flex size-14 items-center justify-center rounded-full bg-text-primary text-lg font-semibold text-text-inverse">
            {initials}
            {/* green when online, grey when offline */}
            <span
              aria-hidden="true"
              className={cn(
                'absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-background-main',
                isOnline ? 'bg-success-base' : 'bg-text-tertiary',
              )}
            />
          </span>
          <p className="mt-3 font-semibold text-text-primary">{name}</p>
          <p className="text-sm text-text-secondary">{subtitle}</p>
        </div>

        <div className="mt-1 px-2">
          {LINKS.map((link) => (
            <div key={link.to}>
              <MenuLink {...link} />
              <DropdownMenuSeparator />
            </div>
          ))}

          {/* Sync status: information only, not a button */}
          <div
            role="status"
            className="flex items-center gap-3 px-1 py-5 text-base font-semibold text-text-primary"
          >
            {isOnline ? (
              <RefreshCw className="size-5 shrink-0" strokeWidth={1.8} />
            ) : (
              <CloudOff
                className="size-5 shrink-0 text-error-base"
                strokeWidth={1.8}
              />
            )}
            {isOnline ? 'Sync is on' : "You're offline"}
          </div>
          <DropdownMenuSeparator />

          <MenuLink label="Settings" icon={Settings} to="/settings" />
          <DropdownMenuSeparator />
        </div>

        <DropdownMenuItem
          onClick={handleLogout}
          disabled={isLoggingOut}
          closeOnClick={false}
          className="mx-auto mt-5 w-[calc(100%-1rem)] justify-center rounded-full border border-error-base py-3 font-semibold text-error-base data-highlighted:bg-error-subtle"
        >
          {isLoggingOut ? 'Logging out...' : 'Log out'}
        </DropdownMenuItem>

        <p className="mt-3 text-center text-xs text-text-tertiary">
          {APP_VERSION}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
