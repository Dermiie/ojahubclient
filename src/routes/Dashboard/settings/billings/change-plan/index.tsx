import { useState } from "react";
import { useNavigate } from "react-router";
import { IoChevronBackOutline } from "react-icons/io5";
import { Clock, Lock } from "lucide-react";

const plans = [
  {
    id: "yearly",
    name: "Yearly",
    price: 48000,
    per: "year",
    badge: "Best value",
    mobileNote: "₦4,000 a month · saves ₦12,000",
    desktopNote:
      "₦4,000 a month. Saves you ₦12,000 a year compared with Monthly.",
  },
  {
    id: "6-months",
    name: "6 months",
    price: 27000,
    per: "6 months",
    mobileNote: "₦4,500 a month",
    desktopNote: "₦4,500 a month.",
  },
  {
    id: "monthly",
    name: "Monthly",
    price: 5000,
    per: "month",
    mobileNote: "Cancel any time",
    desktopNote: "Pay as you go. Cancel any time.",
  },
];

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

const Rings = () => (
  <>
    <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full border border-white/10" />
    <div className="pointer-events-none absolute -right-28 -top-28 size-96 rounded-full border border-white/10" />
  </>
);

const Radio = ({ checked }: { checked: boolean }) => (
  <span
    className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
      checked ? "border-green-700" : "border-gray-400"
    }`}
  >
    {checked && <span className="size-2.5 rounded-full bg-green-700" />}
  </span>
);

const BestValue = () => (
  <span className="rounded-full bg-green-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">
    Best value
  </span>
);

const TrialProgress = () => (
  <div className="h-1.5 w-full rounded-full bg-white/20">
    <div className="h-full w-[70%] rounded-full bg-amber-400" />
  </div>
);

export default function ChangePlans() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState("yearly");

  const plan = plans.find((p) => p.id === selected)!;

  const handlePay = () => {
    // TODO: call your backend to start a Paystack checkout for `plan.id`
    console.log("Pay for", plan.id);
  };

  const handleLater = () => navigate(-1);

  return (
    <>
      {/* ───────── MOBILE (below lg) ───────── */}
      <div className="flex flex-col gap-6 lg:hidden">
        {/* header */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default"
          >
            <IoChevronBackOutline className="size-5" />
          </button>
          <div>
            <p className="text-xs text-gray-500">Adaeze Fabrics</p>
            <h1 className="text-[24px] font-bold leading-tight">
              Keep selling
            </h1>
          </div>
        </div>

        {/* trial banner */}
        <div className="relative overflow-hidden rounded-3xl bg-primary-active p-5 text-white">
          <Rings />
          <div className="relative space-y-3">
            <span className="flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs">
              <Clock className="size-3" />2 days left
            </span>
            <h2 className="text-2xl font-semibold leading-snug">
              Your trial ends Wednesday, 25 Nov
            </h2>
            <p className="text-sm text-white/80">
              Nothing charged yet. Pick a plan and keep going with no break.
            </p>
            <TrialProgress />
          </div>
        </div>

        {/* plan options */}
        <div className="space-y-3">
          <h3 className="font-semibold">Choose how to pay</h3>

          <div role="radiogroup" className="space-y-3">
            {plans.map((p) => {
              const active = p.id === selected;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelected(p.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-green-700 bg-green-50"
                      : "border-border-default"
                  }`}
                >
                  <Radio checked={active} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{p.name}</span>
                      {p.badge && <BestValue />}
                    </div>
                    <p className="text-xs text-gray-500">{p.mobileNote}</p>
                  </div>
                  <span className="text-lg font-semibold">
                    {naira(p.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* footer */}
        <div className="space-y-3">
          <p className="flex items-center justify-center gap-1.5 text-xs text-gray-500">
            <Lock className="size-3" />
            Card or bank transfer, by Paystack
          </p>
          <button
            type="button"
            onClick={handlePay}
            className="w-full rounded-full bg-green-700 py-3.5 text-sm font-semibold text-white"
          >
            Pay {naira(plan.price)}
          </button>
          <button
            type="button"
            onClick={handleLater}
            className="w-full rounded-full border border-border-default py-3.5 text-sm font-semibold"
          >
            Later
          </button>
        </div>
      </div>

      {/* ───────── DESKTOP (lg and up) ───────── */}
      <div className="hidden space-y-6 lg:block">
        {/* header */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default"
          >
            <IoChevronBackOutline className="size-5" />
          </button>
          <div>
            <p className="text-sm text-gray-500">Billing and plan</p>
            <h1 className="text-3xl font-semibold">
              Keep Adaeze Fabrics selling
            </h1>
          </div>
        </div>

        {/* trial banner */}
        <div className="relative overflow-hidden rounded-3xl bg-primary-active p-6 text-white">
          <Rings />
          <div className="relative space-y-3">
            <span className="flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs">
              <Clock className="size-3" />
              Free trial · 2 days left
            </span>
            <h2 className="text-2xl font-semibold">
              Your trial ends on Wednesday, 25 Nov
            </h2>
            <p className="text-sm text-white/80">
              Nothing has been charged. Choose a plan now and everything keeps
              working, with no break.
            </p>
            <TrialProgress />
            <div className="flex justify-between text-xs text-white/70">
              <span>Started 18 Nov</span>
              <span>Day 5 of 7</span>
            </div>
          </div>
        </div>

        {/* plan options */}
        <div className="space-y-1">
          <h3 className="font-semibold">Choose how to pay</h3>
          <p className="text-sm text-gray-500">
            Every plan keeps everything you set up this week.
          </p>
        </div>

        <div role="radiogroup" className="grid grid-cols-3 gap-4">
          {plans.map((p) => {
            const active = p.id === selected;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(p.id)}
                className={`flex flex-col gap-3 rounded-2xl border p-5 text-left transition ${
                  active
                    ? "border-green-700 bg-green-50"
                    : "border-border-default hover:border-gray-400"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Radio checked={active} />
                    {p.name}
                  </span>
                  {p.badge && <BestValue />}
                </div>

                <p className="text-3xl font-semibold">
                  {naira(p.price)}
                  <span className="ml-1 text-sm font-normal text-gray-500">
                    / {p.per}
                  </span>
                </p>

                <p className="text-xs text-gray-600">{p.desktopNote}</p>
              </button>
            );
          })}
        </div>

        {/* action bar */}
        <div className="flex items-center justify-between rounded-2xl bg-gray-100 px-5 py-4">
          <p className="flex items-center gap-2 text-xs text-gray-600">
            <Lock className="size-3.5" />
            Pay by card or bank transfer, handled securely by Paystack.
          </p>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleLater}
              className="text-sm font-semibold"
            >
              Remind me later
            </button>
            <button
              type="button"
              onClick={handlePay}
              className="rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white"
            >
              Pay {naira(plan.price)} for {plan.name}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
