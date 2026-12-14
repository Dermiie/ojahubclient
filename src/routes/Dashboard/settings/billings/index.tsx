import { CreditCard, Landmark, Lock } from "lucide-react";
import { Link } from "react-router";

const payments = [
  {
    date: "27 Oct 2026",
    plan: "Yearly",
    note: "Card ending 4417",
    method: "Card",
    amount: "₦48,000",
    status: "Paid",
    action: "Receipt",
    icon: CreditCard,
  },
  {
    date: "20 Sep 2026",
    plan: "Monthly",
    note: "Bank transfer",
    method: "Transfer",
    amount: "₦5,000",
    status: "Paid",
    action: "Receipt",
    icon: Landmark,
  },
  {
    date: "20 Aug 2026",
    plan: "Monthly",
    note: "Card declined",
    method: "Card declined",
    amount: "₦5,000",
    status: "Failed",
    action: "Details",
    icon: CreditCard,
  },
];

const rowGrid = "grid grid-cols-[1.1fr_1.2fr_1fr_1fr_0.8fr] items-center gap-2";

const Rings = () => (
  <>
    <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full border border-white/10" />
    <div className="pointer-events-none absolute -right-28 -top-28 size-96 rounded-full border border-white/10" />
  </>
);

const ActiveBadge = () => (
  <span className="flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-sm">
    <span className="size-1.5 rounded-full bg-current" />
    Active
  </span>
);

export default function Billings() {
  return (
    <>
      {/* ───────── MOBILE (below lg) ───────── */}
      <div className="flex flex-col gap-8 lg:hidden">
        {/* plan card */}
        <div className="relative overflow-hidden rounded-3xl bg-primary-active p-5 text-white">
          <Rings />
          <div className="relative space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-white/70">Current plan</p>
                <h3 className="text-3xl font-semibold">Yearly</h3>
              </div>
              <ActiveBadge />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-white/70">Renews 27 Oct 2027</span>
                <span className="font-semibold">365 days left</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/25">
                <div className="h-full w-full rounded-full bg-white/80" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/settings/billings/change-plan"
                className="rounded-full bg-white py-3 text-sm font-semibold text-primary-active"
              >
                Change plan
              </Link>
              <button className="rounded-full border border-white/60 py-3 text-sm">
                Renew early
              </button>
            </div>
          </div>
        </div>

        {/* payment history list */}
        <div>
          <h3 className="mb-2 text-lg font-semibold">Payment history</h3>

          <ul className="divide-y divide-background-muted">
            {payments.map((p) => {
              const Icon = p.icon;
              const failed = p.status === "Failed";
              return (
                <li key={p.date} className="flex items-center gap-3 py-4">
                  <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                      failed
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    <Icon className="size-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{p.plan} plan</p>
                    <p className="truncate text-xs text-gray-500">
                      {p.date} · {p.method}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold">{p.amount}</p>
                    <p
                      className={`text-xs ${failed ? "text-red-600" : "text-green-700"}`}
                    >
                      {p.status}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="flex items-center justify-center gap-1.5 pt-6 text-xs text-gray-500">
          <Lock className="size-3" />
          Payments handled securely by Paystack
        </p>
      </div>

      {/* ───────── DESKTOP (lg and up) ───────── */}
      <div className="hidden gap-6 lg:flex">
        {/* plan card */}
        <div className="relative h-85 w-145 overflow-hidden rounded-[33px] bg-primary-active p-10 text-white">
          <Rings />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-white/70">Current plan</p>
                <h3 className="text-2xl font-semibold">Yearly</h3>
              </div>
              <ActiveBadge />
            </div>
            <div className="flex gap-16">
              <div>
                <p className="text-sm text-white/70">Price</p>
                <h3 className="text-xl font-semibold">₦48,000/year</h3>
              </div>
              <div>
                <p className="text-sm text-white/70">Renews on</p>
                <h3 className="text-xl font-semibold">27 Oct 2027</h3>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm text-white/70">Time remaining</p>
              <div className="h-2 w-full rounded-full bg-white/25">
                <div className="h-full w-full rounded-full bg-white/70" />
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                to="/settings/billings/change-plan"
                className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-primary-active"
              >
                Change plan
              </Link>
              <button className="rounded-full border border-white/60 px-5 py-2 text-sm">
                Renew early
              </button>
            </div>
          </div>
        </div>

        {/* payment history table */}
        <div className="w-170 rounded-[28px] border border-background-muted p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Payment history</h3>
            <p className="flex items-center gap-1.5 text-xs text-gray-500">
              <Lock className="size-3" /> Handled by Paystack
            </p>
          </div>

          <div
            className={`${rowGrid} border-t border-background-muted py-3 text-xs text-gray-500`}
          >
            <span>Date</span>
            <span>Plan</span>
            <span>Amount</span>
            <span>Status</span>
            <span />
          </div>

          {payments.map((p) => (
            <div
              key={p.date}
              className={`${rowGrid} border-t border-background-muted py-4 text-sm`}
            >
              <span>{p.date}</span>
              <div>
                <p className="font-semibold">{p.plan}</p>
                <p className="text-xs text-gray-500">{p.note}</p>
              </div>
              <span className="font-semibold">{p.amount}</span>
              <span
                className={`flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs ${
                  p.status === "Paid"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-600"
                }`}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {p.status}
              </span>
              <button className="text-left text-sm font-semibold text-primary-active underline">
                {p.action}
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
