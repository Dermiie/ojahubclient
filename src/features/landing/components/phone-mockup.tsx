// [TAXES] Phone drawings used on the Home page: the frame, the "Add or adjust stock" screen
// (How it works) and the "Stock" screen (feature card).
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  MapPin,
  Minus,
  Plus,
  ShoppingCart,
  Signal,
  Wifi,
} from "lucide-react";
import balogun from "../assets/markets/balogun.jpg";
import CountUp from "@/components/react-bits/count-up";
import { cn } from "cn";

// black phone body with the notch ("dynamic island")
export function PhoneFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative rounded-[52px] bg-ink p-1.75 shadow-[0_30px_70px_-30px_rgb(13_26_19/0.55)] ring-1 ring-text-primary/30",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-[45px] bg-background-main">
        <span className="absolute left-1/2 top-2.5 z-10 h-6.5 w-22 -translate-x-1/2 rounded-full bg-ink" />
        <div className="flex items-center justify-between px-7 pb-1 pt-3.5 text-[11px] font-semibold text-text-primary">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <Signal className="size-3" />
            <Wifi className="size-3" />
            <span className="h-2.5 w-5 rounded-[3px] bg-text-primary" />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

// "Add or adjust stock" (How it works)
export function AdjustStockScreen() {
  return (
    <div className="flex flex-col gap-3 px-3.5 pb-4 pt-2">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-full border border-border-default">
          <ChevronLeft className="size-4" />
        </span>
        <span className="text-[17px] font-semibold tracking-[-0.02em] text-text-primary">
          Add or adjust stock
        </span>
      </div>

      <div className="flex rounded-full bg-background-muted p-1 text-[11px] text-text-secondary">
        <span className="flex-1 rounded-full bg-primary-base py-1.5 text-center font-medium text-text-inverse">
          New stock
        </span>
        <span className="flex-1 py-1.5 text-center">Fix count</span>
        <span className="flex-1 py-1.5 text-center">Damaged</span>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-border-default px-2.5 py-2">
        <img src={balogun} alt="" className="size-7 rounded-md object-cover" />
        <span className="flex-1 leading-tight">
          <span className="block text-[9px] text-text-secondary">Product</span>
          <span className="block text-[12px] font-medium text-text-primary">
            Super Wax Ankara
          </span>
        </span>
        <ChevronDown className="size-4 text-icon-grey" />
      </div>
      <div className="flex items-center gap-2.5 rounded-xl border border-border-default px-2.5 py-2">
        <span className="flex size-7 items-center justify-center rounded-md bg-primary-subtle text-primary-active">
          <MapPin className="size-3.5" />
        </span>
        <span className="flex-1 leading-tight">
          <span className="block text-[9px] text-text-secondary">Location</span>
          <span className="block text-[12px] font-medium text-text-primary">
            Balogun Stall 3
          </span>
        </span>
        <ChevronDown className="size-4 text-icon-grey" />
      </div>

      <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#f8ecdf] px-3 py-4">
        <span className="text-[11px] text-secondary-active">
          Bundles arriving
        </span>
        <div className="flex items-center gap-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-background-main text-text-primary shadow-sm">
            <Minus className="size-4" />
          </span>
          <CountUp
            to={40}
            duration={1.6}
            className="text-[38px] font-semibold tracking-[-0.03em] text-secondary-active"
          />
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary-base text-text-inverse shadow-sm">
            <Plus className="size-4" />
          </span>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-background-main px-3 py-1.5 text-[11px]">
          <span className="text-secondary-active">15</span>
          <ArrowRight className="size-3 text-primary-base" />
          <span className="font-semibold text-primary-base">55 bundles</span>
        </span>
      </div>

      <div>
        <span className="text-[10px] font-medium text-text-primary">
          Note{" "}
          <span className="font-normal text-text-secondary">(optional)</span>
        </span>
        <div className="mt-1 h-14.5 rounded-xl border border-border-default px-2.5 py-2 text-[10px] text-text-tertiary">
          e.g. Container from Apapa, supplier: Chika
        </div>
      </div>

      <span className="mt-1 rounded-full bg-primary-base py-3 text-center text-[11px] font-semibold text-text-inverse">
        Add 40 bundles
      </span>
    </div>
  );
}

// "Stock" screen with the transfers list (feature card)
export function StockScreen() {
  return (
    <div className="flex flex-col gap-2.5 px-3.5 pb-4 pt-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <ShoppingCart className="size-5 text-primary-base" />
          <span className="text-[16px] font-semibold text-text-primary">
            Stock
          </span>
        </span>
        <span className="flex size-7 items-center justify-center rounded-full bg-primary-base text-text-inverse">
          <Plus className="size-4" />
        </span>
      </div>
      <div className="flex rounded-full bg-background-muted p-1 text-[10px] text-text-secondary">
        <span className="flex-1 py-1.5 text-center">Products</span>
        <span className="flex-1 py-1.5 text-center">Locations</span>
        <span className="flex-1 rounded-full bg-primary-base py-1.5 text-center font-medium text-text-inverse">
          Transfers
        </span>
      </div>
      <div className="rounded-xl bg-[#f8ecdf] p-3">
        <div className="flex items-center justify-between text-[9px] text-secondary-active">
          <span>TRF-0021 · Today 9:40am</span>
          <span className="rounded-full bg-secondary-active px-2 py-0.5 text-text-inverse">
            • in transit
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-text-primary">
          <span>
            <span className="block text-[8px] font-normal text-text-secondary">
              From
            </span>
            Maza Maza
          </span>
          <ArrowRight className="size-4 rounded-full bg-background-main p-0.5" />
          <span className="text-right">
            <span className="block text-[8px] font-normal text-text-secondary">
              To
            </span>
            BalogunStall 3
          </span>
        </div>
        <p className="mt-1.5 text-[9px] text-secondary-active">
          Super Wax Ankara x 40 bundles
        </p>
      </div>
      <div className="flex gap-1.5 text-[9px]">
        {["All", "pending · 1", "in transit · 1", "Received"].map((chip, i) => (
          <span
            key={chip}
            className={cn(
              "rounded-full border px-2 py-1",
              i === 0
                ? "border-primary-base bg-primary-base text-text-inverse"
                : "border-border-default text-text-secondary",
            )}
          >
            {chip}
          </span>
        ))}
      </div>
      {[
        [
          "TRF-0022 · Today 11:26am",
          "Balogun Stall 3 → Trade Fair B12",
          "George Wrapper x 6 pieces",
          "Pending",
        ],
        [
          "TRF-0020 · Yesterday",
          "Alaba Store → Balogun Stall 3",
          "Hollandis Wax x 20 pieces",
          "Received",
        ],
      ].map(([ref, route, items, status]) => (
        <div key={ref} className="rounded-xl border border-border-subtle p-3">
          <div className="flex items-center justify-between text-[9px] text-text-secondary">
            <span>{ref}</span>
            <span className="rounded-full bg-background-muted px-2 py-0.5">
              {status}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] font-semibold text-text-primary">
            {route}
          </p>
          <p className="text-[9px] text-text-secondary">{items}</p>
        </div>
      ))}
    </div>
  );
}

// the phone that floats gently up and down (used beside the steps)
export function FloatingPhone({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      animate={{ y: [0, -12, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
