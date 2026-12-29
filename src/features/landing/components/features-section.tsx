// [TAXES] "Everything a wholesale shop needs. Nothing it doesn't." - the six feature cards.
// Desktop: 3-column grid (Stock card is tall). Tablet: 2 columns. Phone: one column.
// Each card has a mouse-following spotlight (React Bits SpotlightCard), lifts on hover, fades in on scroll
// (Framer Motion), and has its own small live animation.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  Landmark,
  Loader2,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
  Wifi,
} from "lucide-react";
import CountUp from "@/components/react-bits/count-up";
import SpotlightCard from "@/components/react-bits/spotlight-card";
import { cn } from "cn";
import { PhoneFrame, StockScreen } from "./phone-mockup";
import Reveal from "./reveal";
import { H2 } from "./section-title";

const EASE = [0.22, 1, 0.36, 1] as const;

// one card: fade-up on scroll + lift on hover + spotlight. `className` carries the grid placement.
function FeatureCard({
  children,
  className,
  surface,
  delay = 0,
}: {
  children: ReactNode;
  /** grid placement (column / row spans) */
  className?: string;
  /** background and padding of the card itself */
  surface: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      className={className}
    >
      <SpotlightCard
        className={cn("h-full rounded-[28px] text-text-inverse", surface)}
      >
        {children}
      </SpotlightCard>
    </motion.div>
  );
}

const cardTitle =
  "text-[22px] font-medium leading-tight tracking-[-0.025em] md:text-[26px]";
const cardText = "mt-2 text-b2-regular leading-relaxed text-text-inverse/85";

// ---------- 1. Invoices on WhatsApp ----------
function WhatsAppCard() {
  return (
    <FeatureCard
      surface="bg-linear-to-tr from-[#103B24] from-60% to-[#2C8553] p-6 md:p-7"
      className="lg:col-start-1 lg:row-start-1"
    >
      <h3 className={cardTitle}>Invoices on WhatsApp</h3>
      <p className={cardText}>
        A clear invoice and payment link in one tap. Your customer needs no app.
      </p>
      <div className="mt-6 rounded-2xl bg-primary-hover p-3">
        <p className="mb-1.5 text-[10px] font-semibold">WhatsApp</p>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 14 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.5, ease: EASE }}
          className="origin-bottom-left rounded-xl bg-[#dcf8c6] p-3 text-[11px] leading-snug text-text-primary"
        >
          Hello Ngozi Fabrics Onitsha, thank you for your business at Adaeze
          Fabrics. Your invoice for Super Wax Ankara x25, Hollandis Wax Print
          x10 is ready. Total due: ₦305,000. View details and pay instantly
          here:{" "}
          <span className="text-[#2563EB] underline">
            ojahub.com/pay/7Kx9Qm2
          </span>
          <span className="block text-right text-[9px] text-text-secondary">
            4:12pm
          </span>
        </motion.div>
      </div>
      <div className="mt-3 flex justify-center">
        <span className="flex items-center gap-2 rounded-full bg-[#ffffff]/12 border-[#F4F6F533] border px-4 py-2 text-[12px] font-medium">
          <Loader2 className="size-3.5 animate-spin" />
          Sending to Ngozi Fabrics
        </span>
      </div>
    </FeatureCard>
  );
}

// ---------- 2. Wholesale prices, set once ----------
const TIERS = [
  { id: "Retail", price: 10000 },
  { id: "Semi", price: 9500 },
  { id: "Bulk", price: 8000 },
];

function PricesCard() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [tier, setTier] = useState(2);

  // while the card is on screen, the picked tier changes every 2.6 seconds
  useEffect(() => {
    if (!inView) return;
    const timer = window.setInterval(
      () => setTier((current) => (current + 1) % TIERS.length),
      2600,
    );
    return () => window.clearInterval(timer);
  }, [inView]);

  return (
    <FeatureCard
      surface="bg-[#8a5a33] p-6 md:p-7"
      className="lg:col-start-2 lg:row-start-1"
    >
      {/* light glow and diagonal stripes */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(135deg,#C39664_0%,#A56F42_45%,#8A5530_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[repeating-linear-gradient(45deg,rgb(70_38_14/0.45)_0_12px,transparent_12px_24px)] mask-[linear-gradient(135deg,rgb(0_0_0/0.25)_25%,black_100%)]"
      />
      <div ref={ref} className="relative flex h-full flex-col">
        <h3 className={cardTitle}>Wholesales prices, set once</h3>
        <p className={cardText}>
          Retail, semi-wholesales and bulk prices apply themselves.
        </p>
        <div className="mt-6 rounded-2xl bg-[#975E32] p-4 lg:mt-auto">
          <p className="text-[11px] font-semibold">Price for Ngozi Fabrics</p>
          <div className="mt-3 flex gap-2">
            {TIERS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTier(index)}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors",
                  tier === index
                    ? "text-text-primary"
                    : "bg-white/20 text-text-inverse",
                )}
              >
                {tier === index && (
                  <motion.span
                    layoutId="tier-pill"
                    className="absolute inset-0 rounded-full bg-background-main"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative">{item.id}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-baseline gap-2 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={TIERS[tier].price}
                initial={{ y: 22, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -22, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="text-[34px] font-semibold tracking-[-0.03em]"
              >
                ₦{TIERS[tier].price.toLocaleString("en-US")}
              </motion.span>
            </AnimatePresence>
            <span className="text-[13px] text-text-inverse/85">per bundle</span>
          </div>
          <p className="mt-2 text-[11px] text-text-inverse/85">
            Applied on every invoice, automatically
          </p>
        </div>
      </div>
    </FeatureCard>
  );
}

// ---------- 3. Stock across every location ----------
function StockCard() {
  return (
    <FeatureCard
      surface="min-h-[560px] bg-[#0E3521] bg-[repeating-linear-gradient(180deg,rgb(255_255_255/0.07)_0_10px,transparent_10px_20px)] p-6 md:p-7"
      className="md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1"
    >
      <h3 className={cardTitle}>Stock across every location</h3>
      <p className={cardText}>
        Stall, shop and warehouse in one view, with transfers you can confirm on
        arrival.
      </p>
      <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-[12px] font-medium backdrop-blur-sm">
        <Truck className="size-4" /> 60 bundles on the way to Stall 3
      </span>
      <motion.div
        initial={{ y: 90, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
        className="absolute -bottom-28 left-1/2 w-67.5 -translate-x-1/2 md:left-auto md:-right-5.5 md:translate-x-0 lg:left-auto lg:-right-2.5 lg:w-72.5 lg:translate-x-0"
      >
        <PhoneFrame className="rotate-[7deg]">
          <StockScreen />
        </PhoneFrame>
      </motion.div>
    </FeatureCard>
  );
}

// ---------- 4. Credit and part payments ----------
function CreditCard() {
  return (
    <FeatureCard
      surface="bg-[conic-gradient(from_0deg_at_55%_50%,#1E2A4A_0deg,#1E2A4A_45deg,#1C3C79_90deg,#1E2A4A_135deg,#1E2A4A_360deg)] p-6 md:p-8"
      className="md:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-start-2"
    >
      <div
        aria-hidden="true"
        className="absolute -right-10 top-0 size-72 rounded-full bg-white/10 blur-3xl"
      />
      <div className="relative flex h-full flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
        <div className="lg:w-[26%]">
          <h3 className={cardTitle}>Credit and part payments</h3>
          <p className={cardText}>
            Track who owes what. Customers can pay in parts with the same link,
            and every part is verified.
          </p>
        </div>
        <div className="flex flex-1 flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex-1 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold">
              <span className="size-1.5 rounded-full bg-[#9CC0FF]" />{" "}
              Part-paid
            </span>
            <p className="mt-3 text-[11px] text-[#CFE8D9]">
              Still to pay
            </p>
            <CountUp
              to={155000}
              prefix="₦"
              duration={2.2}
              className="block text-[34px] font-semibold tracking-[-0.03em]"
            />
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "49%" }}
                viewport={{ once: true }}
                transition={{ duration: 1.4, delay: 0.3, ease: "easeOut" }}
                className="h-full rounded-full bg-primary-light"
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-[#CFE8D9]">
              <span>₦150,000 paid · verified</span>
              <span>of ₦305,000</span>
            </div>
            <div className="mt-4 flex items-center gap-2.5 border-t border-white/15 pt-3">
              <span className="flex size-7 items-center justify-center rounded-md text-[#101A14] bg-secondary-base text-[9px] font-bold">
                NF
              </span>
              <span className="text-[12px] font-medium">
                Ngozi Fabrics Onitsha
              </span>
            </div>
          </div>
          <div className="flex justify-between gap-3 lg:grid lg:grid-cols-2 lg:justify-start">
            {[Landmark, ShieldCheck, Tag, Smartphone].map((Icon, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{
                  delay: 0.5 + index * 0.1,
                  type: "spring",
                  stiffness: 260,
                  damping: 18,
                }}
                className="flex size-11 items-center justify-center rounded-full border border-white/35 bg-white/10"
              >
                <Icon className="size-4.5" />
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </FeatureCard>
  );
}

// ---------- 5. Warnings before you runout ----------
function WarningsCard() {
  return (
    <FeatureCard
      surface="bg-[#8a5a33] p-6 md:p-8"
      className="md:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-start-3"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-tr from-18% from-[#EEB547] via-[#B36113] to-[#7A4113]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgb(0_0_0/0.08)_0_7px,transparent_7px_15px)]"
      />
      <div className="relative flex h-full flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
        <div className="lg:w-[40%]">
          <h3 className={cardTitle}>Warnings before you runout</h3>
          <p className={cardText}>
            OjaHub learns what sells fast and texts you while there's time to
            restock.
          </p>
        </div>
        <div className="flex-1 rounded-2xl bg-secondary-active/75 p-4 backdrop-blur-sm">
          <p className="text-[11px] font-semibold">SMS from OjaHub</p>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-2 rounded-xl bg-black/35 p-3.5 text-[14px] leading-snug"
          >
            Super Wax Ankara at Stall 3 is down to 15 bundles. It may run out in
            2 days. Restock now.
          </motion.p>
          <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-text-primary">
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.8 }}
              className="rounded-full bg-background-main px-3 py-1.5"
            >
              2 days left
            </motion.span>
            <motion.span
              initial={{ opacity: 0, x: 10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.9 }}
              whileHover={{ scale: 1.06 }}
              className="rounded-full bg-background-main px-3 py-1.5"
            >
              Move stock
            </motion.span>
          </div>
        </div>
      </div>
    </FeatureCard>
  );
}

// ---------- 6. Works offline ----------
function OfflineCard() {
  return (
    <FeatureCard
      surface="flex min-h-[288px] flex-col bg-[#0F1A14] p-6 md:p-7"
      className="md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-3"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgb(240_176_74/0.28),transparent_48%)]"
      />
      <div className="relative flex h-full flex-col">
        <h3 className={cardTitle}>Works offline</h3>
        <p className={cardText}>Record sales without data.</p>
        <div className="mt-8 flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3.5 lg:mt-auto">
          <motion.span
            animate={{ opacity: [1, 0.35, 1] }}
            transition={{ duration: 2.2, repeat: Infinity }}
            className="text-[#f0b04a]"
          >
            <Wifi className="size-4" />
          </motion.span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold">
              3 sales saved on this phone
            </span>
            <span className="block text-[11px] text-text-inverse/80">
              Syncs when you're back online
            </span>
          </span>
        </div>
      </div>
    </FeatureCard>
  );
}

export default function FeaturesSection() {
  return (
    <section className="px-5 py-14 md:px-8 md:py-24">
      <div className="mx-auto max-w-300">
        <Reveal className="mx-auto flex max-w-170 flex-col items-center text-center">
          <h2 className={H2}>
            Everything a wholesale shop needs. Nothing it doesn't.
          </h2>
          <p className="mt-4 max-w-100 text-b1-medium text-text-secondary">
            Built for busy markets, slow network and customers who prefer
            transfer
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[392px_352px_288px] lg:gap-6 md:mt-16">
          <WhatsAppCard />
          <PricesCard />
          <StockCard />
          <CreditCard />
          <WarningsCard />
          <OfflineCard />
        </div>
      </div>
    </section>
  );
}
