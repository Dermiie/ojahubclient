// [TAXES] The product dashboard shown under the hero.
// It is drawn once at a fixed 1200 x 826 size and then scaled to fit its box, so the layout
// stays exactly like the design from desktop all the way down to a phone.
// Animations (Framer Motion): numbers count up, the line draws, bars grow, the gauge fills.
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  ChevronDown,
  CreditCard,
  FileText,
  LayoutGrid,
  MapPin,
  PanelLeft,
  Package,
  Repeat2,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import logo from "@/assets/logo/Logo-forgot password.svg";
import CountUp from "@/components/react-bits/count-up";
import { cn } from "cn";

const BASE_W = 1200;
const BASE_H = 826;

type NavItem = { name: string; icon: typeof LayoutGrid; active?: boolean };
const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [{ name: "Home", icon: LayoutGrid, active: true }],
  },
  {
    label: "Sell",
    items: [
      { name: "Invoices", icon: FileText },
      { name: "Customers", icon: Users },
    ],
  },
  {
    label: "Stock",
    items: [
      { name: "Products", icon: Package },
      { name: "Locations", icon: MapPin },
      { name: "Transfers", icon: Repeat2 },
    ],
  },
  {
    label: "Money",
    items: [
      { name: "Payments", icon: CreditCard },
      { name: "Settings", icon: Settings },
    ],
  },
];

// last 7 days: height in px (out of 130) and colour
const BARS = [
  { day: "Wed", h: 67, tone: "bg-primary-light" },
  { day: "Thu", h: 94, tone: "bg-primary-light" },
  { day: "Fri", h: 113, tone: "bg-primary-light" },
  { day: "Sat", h: 128, tone: "bg-primary-base", tip: "₦740k" },
  { day: "Sun", h: 31, tone: "bg-primary-light" },
  { day: "Mon", h: 59, tone: "bg-primary-light" },
  { day: "Today", h: 81, tone: "bg-[#12432A]", bold: true },
];

// the points of the sales line (x 0-210, y 0-100)
const LINE_POINTS: [number, number][] = [
  [0, 88],
  [52, 62],
  [76, 66],
  [104, 44],
  [130, 50],
  [160, 27],
  [210, 6],
];
const LINE = LINE_POINTS.map(([x, y]) => `${x},${y}`).join(" ");
const AREA = `M0,100 L${LINE_POINTS.map(([x, y]) => `${x},${y}`).join(" L")} L210,100 Z`;

const PAY_ROWS = [
  {
    name: "Bank transfer",
    amount: "₦392,000",
    pct: "81%",
    dot: "bg-[#12432A]",
  },
  { name: "Cash", amount: "₦64,500", pct: "13%", dot: "bg-secondary-base" },
  { name: "Card", amount: "₦30,000", pct: "6%", dot: "bg-primary-light" },
];

export default function DashboardPreview({
  className,
}: {
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // keep the scale in step with the width of the box
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setScale(el.clientWidth / BASE_W),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const grow = {
    initial: { scaleY: 0 },
    whileInView: { scaleY: 1 },
    viewport: { once: true, amount: 0.3 },
  };

  return (
    <div
      ref={box}
      role="img"
      aria-label="OjaHub dashboard: today's sales, money owed to you, last 7 days and how you got paid"
      className={cn(
        "relative w-full overflow-hidden rounded-4 bg-background-main shadow-[0_24px_70px_-28px_rgb(18_67_42/0.35)] ring-1 ring-border-subtle md:rounded-[28px]",
        className,
      )}
      // the height follows the scale (it changes with the screen, so it is set here and not as a class)
      style={{ height: BASE_H * scale }}
    >
      <div
        aria-hidden="true"
        className="flex origin-top-left select-none"
        style={{ width: BASE_W, height: BASE_H, transform: `scale(${scale})` }}
      >
        {/* ---------- sidebar ---------- */}
        <aside className="flex w-54.5 shrink-0 flex-col border-r border-border-subtle px-3 pb-5 pt-5">
          <div className="flex items-center justify-between px-1">
            <img src={logo} alt="" className="h-8 w-auto" />
            <span className="flex size-7 items-center justify-center rounded-md border border-border-default text-icon-grey">
              <PanelLeft className="size-4" />
            </span>
          </div>
          <div className="mt-6 flex flex-col gap-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-col gap-1">
                <span className="px-2 text-[12px] text-text-tertiary">
                  {group.label}
                </span>
                {group.items.map((item) => (
                  <span
                    key={item.name}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px]",
                      item.active
                        ? "bg-primary-base font-medium text-text-inverse"
                        : "text-icon-grey",
                    )}
                  >
                    <item.icon className="size-4.5" />
                    {item.name}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-auto rounded-xl bg-[#EEDCC680] p-3">
            <div className="flex items-center justify-between text-[12px] text-secondary-active">
              <span className="font-medium">Yearly plan</span>
              <span className="text-[10px]">365 days left</span>
            </div>
            <div className="my-2.5 h-1 rounded-full bg-secondary-text-secondary-active" />
            <span className="text-[11px] text-secondary-active underline">
              Manage plan
            </span>
          </div>
        </aside>

        {/* ---------- main ---------- */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* top bar */}
          <div className="flex h-15.5 items-center justify-between border-b border-border-subtle px-6">
            <span className="flex h-9 w-90 items-center gap-2 rounded-lg bg-background-card px-3 text-[12px] text-text-secondary">
              <Search className="size-3.5" /> Search invoice, customer or
              product...
            </span>
            <div className="flex items-center gap-4">
              <span className="flex size-9 items-center justify-center rounded-lg border border-border-default text-icon-grey">
                <Bell className="size-4" />
              </span>
              <span className="flex items-center gap-2.5">
                <span className="relative flex size-9 items-center justify-center rounded-full bg-[#12432A] text-[11px] font-semibold text-text-inverse">
                  AO
                  <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-white bg-success-base animate-caret-blink " />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-[12px] font-semibold text-text-primary">
                    Adaeze Okonkwo
                  </span>
                  <span className="text-[10px] text-text-secondary">
                    Organisation Owner
                  </span>
                </span>
                <ChevronDown className="size-3.5 text-icon-grey" />
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-hidden px-6 pt-5">
            {/* greeting row */}
            <div className="flex items-center justify-between">
              <h3 className="text-[30px] font-semibold tracking-[-0.03em] text-text-primary">
                Good afternoon, Adaeze
              </h3>
              <div className="flex items-center gap-3">
                <span className="flex rounded-full bg-background-muted p-1 text-[12px] text-text-secondary">
                  <span className="rounded-full bg-primary-base px-3 py-1 font-medium text-text-inverse">
                    Today
                  </span>
                  <span className="px-3 py-1">Week</span>
                  <span className="px-3 py-1">Month</span>
                </span>
                <span className="rounded-full bg-primary-base px-4 py-2 text-[12px] font-medium text-text-inverse">
                  New Invoice +
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-[1fr_318px] gap-6">
              {/* left column */}
              <div className="flex flex-col gap-6">
                {/* today's sales */}
                <div className="relative h-75.5 overflow-hidden rounded-[22px] bg-primary-hover p-6 text-text-inverse">
                  <p className="text-[13px] text-text-inverse/80">
                    Today's sales
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <CountUp
                      to={500}
                      prefix="₦468,"
                      duration={3}
                      className="text-[44px] font-semibold tracking-[-0.03em]"
                    />
                    <span className="flex items-center gap-1 rounded-full bg-primary-light px-3 py-1 text-[12px] font-medium text-primary-active">
                      <ArrowUpRight className="size-3" /> 12% vs last Tue
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] text-text-inverse/85">
                    14 invoices • 11 paid • 3 waiting
                  </p>
                  <span className="absolute right-5 top-5 flex size-11 items-center justify-center rounded-full bg-background-main text-primary-active">
                    <ArrowUpRight className="size-4" />
                  </span>
                  <svg
                    viewBox="0 0 210 100"
                    preserveAspectRatio="none"
                    className="absolute bottom-13 left-6 h-32.5 w-[calc(100%-48px)]"
                  >
                    <motion.path
                      d={AREA}
                      className="fill-[#12432A]/45"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.8 }}
                    />
                    <motion.polyline
                      points={LINE}
                      fill="none"
                      strokeWidth="2"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                      className="stroke-primary-light"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 3 }}
                      viewport={{ once: true }}
                      transition={{ duration: 3.5, ease: "easeInOut" }}
                    />
                  </svg>
                  <div className="absolute inset-x-6 bottom-5 flex justify-between text-[12px] text-text-inverse/80">
                    {["8am", "10am", "12pm", "2pm", "Now"].map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>

                {/* last 7 days */}
                <div className="h-71.5 rounded-[22px] border border-border-subtle p-5">
                  <p className="text-[20px] font-semibold text-text-primary">
                    Last 7 days
                  </p>
                  <p className="text-[12px] text-text-secondary">
                    ₦3,358,000 in sales • best day Saturday
                  </p>
                  <div className="mt-6 flex items-end justify-around">
                    {BARS.map((bar, index) => (
                      <div
                        key={bar.day}
                        className="flex w-11.5 flex-col items-center gap-2"
                      >
                        <div className="relative flex h-32. w-full items-end">
                          {bar.tip && (
                            <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-full bg-icon-grey px-2 py-0.5 text-[10px] text-text-inverse">
                              {bar.tip}
                            </span>
                          )}
                          <motion.div
                            {...grow}
                            transition={{
                              duration: 0.8,
                              delay: 0.15 + index * 0.08,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={cn(
                              "w-full origin-bottom rounded-lg",
                              bar.tone,
                            )}
                            style={{ height: bar.h }}
                          />
                        </div>
                        <span
                          className={cn(
                            "text-[11px] text-text-secondary",
                            bar.bold && "font-semibold text-text-primary",
                          )}
                        >
                          {bar.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* right column */}
              <div className="flex flex-col gap-5">
                {/* Money owed to you */}
                <div className="h-43.25 rounded-[25px] bg-[#EEDCC680] px-6.25">
                  <div className="flex flex-col ">
                    <div className="flex items-center justify-between">
                      <p className="text-[12px] text-secondary-active">
                        Money owed to you
                      </p>
                      <span className="flex size-11 items-center justify-center rounded-full bg-background-main text-primary-active">
                        <ArrowUpRight className="size-4" />
                      </span>
                    </div>
                    <CountUp
                      to={40000}
                      prefix="₦1,2"
                      duration={1}
                      className="mt-3 block text-[34px] font-semibold tracking-[-0.03em] text-text-primary"
                    />
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-[11px] text-secondary-active">
                    <span className="flex -space-x-2">
                      {["BT", "MT", "+6"].map((initials, i) => (
                        <span
                          key={initials}
                          className={cn(
                            "flex size-6 items-center justify-center rounded-full border border-[#EEDCC680] text-[8px] font-semibold text-text-inverse",
                            i === 0
                              ? "bg-secondary-base"
                              : i === 1
                                ? "bg-primary-active"
                                : "bg-icon-grey",
                          )}
                        >
                          {initials}
                        </span>
                      ))}
                    </span>
                    8 customers owing
                  </div>
                </div>

                {/* Paid today */}
                <div className="flex h-26.5 items-center gap-4 rounded-[22px] border border-border-subtle px-5">
                  <svg viewBox="0 0 64 40" className="w-16 shrink-0">
                    <path
                      d="M6 36 A26 26 0 0 1 58 36"
                      fill="none"
                      strokeWidth="6"
                      strokeLinecap="round"
                      className="stroke-background-muted"
                    />
                    <motion.path
                      d="M6 36 A26 26 0 0 1 58 36"
                      fill="none"
                      strokeWidth="6"
                      strokeLinecap="round"
                      className="stroke-primary-hover"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 0.79 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, ease: "easeOut" }}
                    />
                    <text
                      x="32"
                      y="36"
                      textAnchor="middle"
                      className="fill-text-primary text-[11px] font-semibold"
                    >
                      79%
                    </text>
                  </svg>
                  <div>
                    <p className="text-[16px] font-semibold text-text-primary">
                      Paid today
                    </p>
                    <p className="text-[11px] leading-snug text-text-secondary">
                      11 of 14 invoices cleared. 3 still waiting for transfer.
                    </p>
                  </div>
                </div>

                {/* How you got paid  */}
                <div className="h-71.5 rounded-[22px] border border-border-subtle p-5">
                  <p className="text-[20px] font-semibold text-text-primary">
                    How you got paid
                  </p>
                  <p className="text-[12px] text-text-secondary">
                    Today • ₦486,500
                  </p>
                  <div className="mt-5 flex h-2 gap-1">
                    {[81, 13, 6].map((w, i) => (
                      <motion.span
                        key={w}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.9,
                          delay: 0.2 + i * 0.12,
                          ease: "easeOut",
                        }}
                        className={cn(
                          "origin-left rounded-full",
                          i === 0
                            ? "bg-[#12432A]"
                            : i === 1
                              ? "bg-secondary-base"
                              : "bg-primary-light",
                        )}
                        style={{ width: `${w}%` }}
                      />
                    ))}
                  </div>
                  <div className="mt-4 flex flex-col gap-3">
                    {PAY_ROWS.map((row) => (
                      <div
                        key={row.name}
                        className="flex items-center gap-3 text-[12px]"
                      >
                        <span className={cn("size-2 rounded-full", row.dot)} />
                        <span className="flex-1 font-medium text-text-primary">
                          {row.name}
                        </span>
                        <span className="font-medium text-text-primary">
                          {row.amount}
                        </span>
                        <span className="w-8 text-right text-text-secondary">
                          {row.pct}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center gap-3 rounded-xl bg-primary-light px-3 py-3 text-[11px] text-[#12432A]">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-background-main">
                      <ShieldCheck className="size-4" />
                    </span>
                    <span>
                      <span className="block font-semibold">
                        9 transfers verified by Oja Hub.
                      </span>
                      No alert to check
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* the two cards that are cut off at the bottom */}
            <div className="mt-6 grid grid-cols-[1fr_318px] gap-6">
              <div className="flex items-center justify-between px-5 pt-4 text-[20px] font-semibold text-text-primary">
                Recent invoices{" "}
                <span className="text-[12px] font-semibold text-primary-active">
                  View all
                </span>
              </div>
              <div className="flex items-center justify-between px-5 pt-4 text-[20px] font-semibold text-text-primary">
                Stock watch{" "}
                <span className="text-[12px] font-semibold text-primary-active">
                  All stock
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
