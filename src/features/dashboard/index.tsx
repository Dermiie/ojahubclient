import { getGreeting } from '@/lib/dateAndTime';
import { useUser } from '@/provider/user-context';
import OjahubLogo from '@/assets/logo/ojahub-logo.png';

import DashboardCard from '@/components/dashboard/dashboardCard';
import SetupChecklist, {
  type SetupTask,
} from '@/components/dashboard/setupChecklist';

import SalesChart, { type DailySales } from '@/components/dashboard/salesChart';

import EmptyStock from '@/components/dashboard/emptyStock';

import MoneyOwed from '@/components/dashboard/moneyOwed';
import EmptyInvoice from '@/components/dashboard/emptyInvoice';
import { Bell, SearchIcon } from 'lucide-react';
// import { useSubscription } from '@/api/subscription/subscriptionApi';
import TrialBanner from '@/components/dashboard/trialBanner';

const SETUP_TASKS: SetupTask[] = [
  { label: 'Business details', done: true, href: '/onboarding/step-one' },
  { label: 'First location', done: true, href: '/locations' },
  { label: 'Add your products', done: false, href: '/products' },
  { label: 'Add payout bank account', done: false, href: '/settings' },
  { label: 'Add your first customer', done: false, href: '/customers' },
  { label: 'Send your first invoice', done: false, href: '/invoices' },
];

const SAMPLE_SALES: DailySales[] = [
  { date: '2026-11-24', amountKobo: 40000000 }, // ₦400,000
  { date: '2026-11-25', amountKobo: 60000000 }, // ₦600,000
  { date: '2026-11-26', amountKobo: 70000000 }, // ₦700,000
  { date: '2026-11-28', amountKobo: 85000000 }, // ₦850,000, best day
  { date: '2026-11-27', amountKobo: 30000000 }, // ₦300,000
  { date: '2026-11-29', amountKobo: 50000000 }, // ₦500,000
  { date: '2026-11-30', amountKobo: 800000 }, // ₦8,000, today
];

const Dashboard = () => {
  const { user } = useUser();

  const { greeting, firstName } = getGreeting(user?.name || '');

  return (
    <div className="space-y-6 md:space-y-2">
      <TrialBanner />
      <header className="flex gap-2 items-center mb-4">
        <div className="h-10 w-10 md:hidden">
          <img
            src={OjahubLogo}
            alt="ojahub-logo"
            className="object-contain size-full"
          />
        </div>
        <h1 className=" w-[60%] flex flex-col md:block lg:text-h3-bold">
          <span className="font-light text-md lg:font-bold md:text-h3-semibold">
            {greeting},{' '}
          </span>
          <span className="font-bold text-h4-medium md:text-h3-semibold">
            {firstName}
          </span>
        </h1>

        <div className="ml-auto flex items-center gap-2 md:hidden">
          <button
            type="button"
            aria-label="Search"
            className="flex size-[46px] items-center justify-center rounded-full border border-border-default bg-white"
          >
            <SearchIcon />
          </button>

          {/* the add button opens the Add product page for now */}
          <button
            type="button"
            aria-label="Add stock"
            // onClick={() => navigate('/products/new')}
            className="flex size-[46px] items-center justify-center rounded-full"
          >
            <Bell />
          </button>
        </div>
      </header>

      <main className="flex flex-col gap-6 ">
        <div className="space-y-6 md:gap-6 md:grid md:grid-cols-[4fr_2fr] ">
          <DashboardCard />

          <SetupChecklist
            tasks={SETUP_TASKS}
            timeLeft="About 2 minutes to go"
          />
        </div>
        <div className="space-y-6 md:gap-6 md:grid md:grid-cols-[4fr_2fr]">
          <SalesChart days={SAMPLE_SALES} />
          <MoneyOwed />
        </div>
        <div className="space-y-6 md:gap-6 md:grid md:grid-cols-[4fr_2fr]">
          <EmptyInvoice />
          <EmptyStock />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
