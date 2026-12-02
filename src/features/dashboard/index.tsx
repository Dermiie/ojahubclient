import { getGreeting } from '@/lib/dateAndTime';
import { useUser } from '@/provider/user-context';
import AddProduct from '@/assets/Images/AddProduct.png';
import AddInvoice from '@/assets/Images/AddInvoice.png';

import DashboardCard from '@/components/dashboard/dashboardCard';
import SetupChecklist, {
  type SetupTask,
} from '@/components/dashboard/setupChecklist';
import { ArrowRight, ReceiptText } from 'lucide-react';
import SalesChart, { type DailySales } from '@/components/dashboard/salesChart';
import { Button } from '@/components/ui/button';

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
  return (
    <div className="space-y-6">
      <h1 className="text-h3-bold">{getGreeting(user?.name || '')}</h1>

      <main className="flex gap-6">
        <div className="w-3/5 space-y-6">
          <DashboardCard />

          <SalesChart days={SAMPLE_SALES} />

          <div className="p-6 border border-border-subtle rounded-2xl flex justify-center items-center flex-col text-center">
            <div className="h-20 w-20 mb-5">
              <img src={AddInvoice} className="size-full object-contain" />
            </div>
            <div className="space-y-2 mb-4">
              <h2 className="text-h5-bold">No invoices yet</h2>
              <p className="text-text-secondary">
                Create an invoice, send it on WhatsApp and your customer pays
                with their own one-time account number.
              </p>
            </div>
            <Button size={'lg'}>
              Create invoice <ArrowRight />
            </Button>
          </div>
        </div>
        <div className="w-2/5 space-y-6">
          <SetupChecklist
            tasks={SETUP_TASKS}
            timeLeft="About 2 minutes to go"
          />

          <div className="bg-secondary-base/20 rounded-2xl p-6 text-secondary-active space-y-3">
            <div className="p-2 bg-background-main w-fit rounded-lg">
              <ReceiptText size={20} className="" />
            </div>
            <p>Money owed to you</p>
            <p className="text-h2-bold text-chart-5">₦0</p>
            <p>
              When a customer pays part or asks you to “book me down”, what they
              owe is tracked here automatically.
            </p>
          </div>

          <div className="p-6 border border-border-subtle rounded-2xl flex justify-center items-center flex-col text-center">
            <div className="h-30 w-30">
              <img src={AddProduct} className="size-full object-contain" />
            </div>
            <div className="space-y-2 mb-4">
              <h2 className="text-h5-bold">No stock to watch yet</h2>
              <p className="text-text-secondary">
                Add products and we’ll text you before your best sellers run
                out.
              </p>
            </div>
            <Button size={'lg'} variant={'outline'}>
              Add a product +
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
