import { NavLink, useLocation, useNavigate } from 'react-router';

import logo from '@/assets/logo/Logo-forgot password.svg';
import {
  House,
  FileText,
  Users,
  Package,
  MapPin,
  ArrowLeftRight,
  CreditCard,
  Settings,
  PanelLeftClose,
  Tags,
  Bell,
  Search,
  ChevronRight,
  CircleHelp,
  LogOut,
  Menu,
} from 'lucide-react';
import SidebarPlan from './sidebarBar';
import { getInitials } from '@/lib/utils';
import { useUser } from '@/provider/user-context';
import { useLogout } from '@/api/auth/authApi';
import { useOnboardingState } from '@/api/onboarding/onboarding';
import { toast } from '@/lib/toast';

const LOGIN = '/auth/login';
const SUPPORT = '/support';

/** "owner" → "Owner" */
const roleLabel = (role?: string) =>
  role ? role[0].toUpperCase() + role.slice(1) : '';

const navigationGroups = [
  {
    title: 'Overview',
    items: [{ label: 'Home', path: '/dashboard', icon: House }],
  },
  {
    title: 'Sell',
    items: [
      { label: 'Invoices', path: '/invoices', icon: FileText },
      { label: 'Customers', path: '/customers', icon: Users },
    ],
  },
  {
    title: 'Stocks',
    items: [
      { label: 'Products', path: '/products', icon: Package },
      { label: 'Locations', path: '/locations', icon: MapPin },
      { label: 'Transfer', path: '/transfers', icon: ArrowLeftRight },
    ],
  },
  {
    title: 'Money',
    items: [
      { label: 'Payments', path: '/payments', icon: CreditCard },
      { label: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

const mobileNavigationGroups = [
  {
    title: 'Sell',
    items: [
      {
        label: 'Invoices',
        description: '2 waiting for transfer',
        icon: FileText,
        path: '/invoices',
      },
      {
        label: 'Customers',
        description: '8 owe you ₦1.24m',
        icon: Users,
        path: '/customers',
      },
      {
        label: 'Payments',
        description: '₦486,500 received today',
        icon: CreditCard,
        path: '/payments',
      },
    ],
  },
  {
    title: 'Stock',
    items: [
      {
        label: 'Stock',
        description: 'Products, locations and transfers',
        icon: Package,
        path: '/products',
      },
      {
        label: 'Price profiles',
        description: 'Retail · Semi-wholesale · Bulk',
        icon: Tags,
        path: '/products',
      },
    ],
  },
  {
    title: 'Alerts',
    items: [
      {
        label: 'Notifications',
        description: 'Payments, stock arrivals, low stock',
        icon: Bell,
        path: '/dashboard',
      },
    ],
  },
  {
    title: 'Account',
    items: [
      {
        label: 'Settings',
        description: 'Business, billing, payout and security',
        icon: Settings,
        path: '/settings',
      },
    ],
  },
];

const mobileBottomNavGroup = [
  '/dashboard',
  '/invoices',
  '/customers',
  '/products',
  '/locations',
  '/transfers',
  '/payments',
  '/support',
  '/settings/business-profile',
  '/settings/billings',
  '/settings/payout',
  '/settings/account-security',
];

type SidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileOpen: () => void;
  onMobileClose: () => void;
};

export default function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileOpen,
  onMobileClose,
}: SidebarProps) {
  const { pathname } = useLocation();
  const { user } = useUser();
  const navigate = useNavigate();
  const { data: onboarding } = useOnboardingState();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const profileSubtitle = [roleLabel(user?.role), onboarding?.business?.name]
    .filter(Boolean)
    .join(' · ');

  const handleSupport = () => {
    onMobileClose();
    navigate(SUPPORT);
  };

  const handleLogout = () => {
    // onSettled: the session is cleared even if the request fails
    logout(undefined, {
      onSettled: () => {
        onMobileClose();
        toast.success("You've logged out", {
          description: 'See you again soon.',
        });
        navigate(LOGIN, { replace: true });
      },
    });
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside
        className={`fixed left-0 top-0 z-40 hidden h-dvh shrink-0 flex-col gap-7 overflow-hidden border-r border-border-default bg-white pt-7 pb-6 transition-[width] duration-300 ease-in-out shorter:gap-4 shorter:py-4 shortest:gap-3 shortest:py-3 lg:flex ${
          collapsed ? 'w-[80px] px-2' : 'w-[260px] px-[14px]'
        }`}
      >
        {/* BRAND */}
        <div
          className={`flex h-10 shrink-0 items-center shortest:h-8 ${
            collapsed ? 'justify-center' : 'justify-between px-3'
          }`}
        >
          {!collapsed && (
            <img
              src={logo}
              alt="ojahub logo"
              className="h-[39.86px] w-[106px] object-contain shortest:h-8"
            />
          )}

          <button
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border-default text-text-secondary transition-colors hover:bg-gray-100"
          >
            <PanelLeftClose
              size={18}
              className={`transition-transform duration-300 ${
                collapsed ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* DESKTOP NAVIGATION */}
        <nav className="flex w-full flex-col gap-5 shorter:gap-3">
          {navigationGroups.map((group) => (
            <div
              key={group.title}
              className="flex w-full flex-col gap-2 shorter:gap-1"
            >
              {!collapsed && (
                <h2 className="px-[13px] text-[11px] font-semibold uppercase tracking-wide text-text-secondary shortest:hidden">
                  {group.title}
                </h2>
              )}

              <div className="flex w-full flex-col gap-1 shorter:gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/dashboard'}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex h-[38px] w-full shrink-0 items-center rounded-[9px] shorter:h-8 shortest:h-7 text-[14px] font-medium transition-all duration-200 ${
                          collapsed
                            ? 'justify-center px-0'
                            : 'justify-start gap-[11px] px-[14px]'
                        } ${
                          isActive
                            ? 'bg-primary-base text-white'
                            : 'bg-white text-text-primary hover:bg-primary-subtle hover:text-text-secondary'
                        }`
                      }
                    >
                      <Icon size={18} strokeWidth={1.8} className="shrink-0" />

                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* YEARLY PLAN */}
        {!collapsed && <SidebarPlan />}
      </aside>

      {/* MOBILE AND TABLET NAVIGATION */}
      <div className="lg:hidden">
        {/* BACKGROUND OVERLAY */}
        <button
          aria-label="Close navigation"
          onClick={onMobileClose}
          className={`fixed inset-x-0 top-0 bottom-[82px] z-40 bg-black/40 transition-opacity duration-300 ${
            mobileOpen
              ? 'visible opacity-100'
              : 'invisible pointer-events-none opacity-0'
          }`}
        />

        {/* EXPANDABLE MENU */}
        <aside
          aria-hidden={!mobileOpen}
          className={`fixed bottom-[82px] left-0 z-40 flex h-[75dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-border-default bg-white px-3 pt-4 pb-4 shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileOpen
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-[110%] opacity-0'
          }`}
        >
          {/* PROFILE HEADER */}
          <div className="mb-4 flex shrink-0 items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-base text-sm font-semibold text-white">
                {getInitials(user?.name || '')}
              </div>

              <div>
                <h2 className="text-sm font-semibold text-text-primary">
                  {user?.name}
                </h2>

                <p className="text-xs text-text-secondary">{profileSubtitle}</p>
              </div>
            </div>
          </div>

          {/* SEARCH */}
          <div className="mb-4 flex h-10 shrink-0 items-center gap-3 rounded-xl bg-gray-100 px-3">
            <Search size={17} className="text-icon-grey" />

            <input
              type="text"
              placeholder="Search products, customers, invoices"
              className="w-full bg-transparent text-xs outline-none placeholder:text-text-secondary"
            />
          </div>

          {/* NAVIGATION GROUPS */}
          <nav className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain">
            {mobileNavigationGroups.map((group) => (
              <div key={group.title}>
                <h3 className="mb-2 text-[11px] font-medium text-text-secondary">
                  {group.title}
                </h3>

                <div className="rounded-2xl bg-gray-100 px-3">
                  {group.items.map((item, index) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.label}
                        to={item.path}
                        onClick={onMobileClose}
                        className={`flex items-center gap-3 py-3 ${
                          index !== group.items.length - 1
                            ? 'border-b border-border-default'
                            : ''
                        }`}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary-base">
                          <Icon size={17} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-text-primary">
                            {item.label}
                          </p>

                          <p className="truncate text-[10px] text-text-secondary">
                            {item.description}
                          </p>
                        </div>

                        <ChevronRight
                          size={17}
                          className="shrink-0 text-icon-grey"
                        />
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* SUPPORT */}
            <div>
              <h3 className="mb-2 text-[11px] font-medium text-text-secondary">
                Support
              </h3>

              <div className="rounded-2xl bg-gray-100 px-3">
                <button
                  onClick={handleSupport}
                  className="flex w-full items-center gap-3 border-b border-border-default py-3 text-left"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white">
                    <CircleHelp size={17} />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-medium">Help and support</p>

                    <p className="text-[10px] text-text-secondary">
                      Questions, guides and contact
                    </p>
                  </div>

                  <ChevronRight size={17} />
                </button>

                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-3 py-3 text-left text-red-500"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50">
                    <LogOut size={17} />
                  </div>

                  <span className="text-sm font-medium">
                    {isLoggingOut ? 'Logging out...' : 'Log out'}
                  </span>
                </button>
              </div>
            </div>
          </nav>
        </aside>

        {/* FIXED MOBILE BOTTOM NAVIGATION */}
        {mobileBottomNavGroup.includes(pathname) && (
          <nav className="fixed bottom-0 left-0 z-50 h-16 w-full lg:hidden rounded-t-2xl bg-background-main shadow-[0_-2px_8px_rgba(0,0,0,0.08)]">
            {/* NAVIGATION ITEMS */}
            <div className="relative z-10 flex h-full items-center justify-around px-2">
              {/* HOME */}
              <NavLink
                to="/dashboard"
                end
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center gap-1 text-xs ${
                    isActive ? 'text-primary-base' : 'text-[#9AA6A2]'
                  }`
                }
              >
                <House size={23} />
                <span>Home</span>
              </NavLink>

              {/* INVOICES */}
              <NavLink
                to="/invoices"
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center gap-1 text-xs ${
                    isActive ? 'text-primary-base' : 'text-[#9AA6A2]'
                  }`
                }
              >
                <FileText size={23} />
                <span>Invoices</span>
              </NavLink>

              {/* PRODUCTS */}
              <NavLink
                to="/products"
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center gap-1 text-xs ${
                    isActive ? 'text-primary-base' : 'text-[#9AA6A2]'
                  }`
                }
              >
                <Package size={23} />
                <span>Products</span>
              </NavLink>

              {/* CUSTOMERS */}
              <NavLink
                to="/customers"
                onClick={onMobileClose}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center gap-1 text-xs ${
                    isActive ? 'text-primary-base' : 'text-[#9AA6A2]'
                  }`
                }
              >
                <Users size={23} />
                <span>Customers</span>
              </NavLink>
              <button
                onClick={() => (mobileOpen ? onMobileClose() : onMobileOpen())}
                className={`flex flex-1 flex-col items-center gap-1 text-xs ${
                  mobileOpen ? 'text-primary-base' : 'text-[#9AA6A2]'
                }`}
              >
                <Menu size={23} />
                <span>Menu</span>
              </button>
            </div>
          </nav>
        )}
      </div>
    </>
  );
}
