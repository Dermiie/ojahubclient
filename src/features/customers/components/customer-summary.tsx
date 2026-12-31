import { useCallback, useEffect, useRef, useState } from "react";
import { formatNaira } from "@/lib/invoices";
import type { CustomerRecord, PriceProfile } from "../types/customer";

type CustomersSummaryProps = {
  customers: CustomerRecord[];
};

// "Owed to you" card rings
function CardRings({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 136 134"
      fill="none"
      className={`pointer-events-none absolute right-0 top-0 h-33.5 w-34 max-w-none text-white/15 ${className}`}
    >
      <circle
        cx="113.691"
        cy="20.67"
        r="42.4"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <circle
        cx="113.691"
        cy="20.67"
        r="74.4"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <circle
        cx="113.691"
        cy="20.67"
        r="106.4"
        stroke="currentColor"
        strokeWidth="1.55"
      />
    </svg>
  );
}

/** Tally how many customers sit in each price profile. */
function profileCounts(customers: CustomerRecord[]) {
  const counts: Record<PriceProfile, number> = {
    Retail: 0,
    "Semi-wholesale": 0,
    "Bulk importer": 0,
  };
  for (const c of customers) {
    counts[c.priceProfile] += 1;
  }
  return counts;
}

/** "By price profile" bars */
function ProfileBar({
  retailPct,
  semiPct,
  bulkPct,
}: {
  retailPct: number;
  semiPct: number;
  bulkPct: number;
}) {
  return (
    <div className="flex h-3 w-full overflow-hidden items-center rounded-full bg-transparent gap-2.5 ">
      {retailPct > 0 && (
        <div
          className="h-full rounded-full bg-[#12432A]"
          style={{ width: `${retailPct}%` }}
        />
      )}
      {semiPct > 0 && (
        <div
          className="h-full rounded-full bg-primary-base"
          style={{ width: `${semiPct}%` }}
        />
      )}
      {bulkPct > 0 && (
        <div
          className="h-full rounded-full bg-secondary-active"
          style={{ width: `${bulkPct}%` }}
        />
      )}
    </div>
  );
}

const INTERVAL_MS = 5000;
/** Real slides are 0–2. */
const REAL_SLIDES = 3;
/** Min horizontal finger travel (px) before a swipe counts. */
const SWIPE_THRESHOLD = 40;

export default function CustomersSummary({ customers }: CustomersSummaryProps) {
  // --- derived metrics (shared by desktop grid + carousel slides) ---
  const totalOwed = customers.reduce(
    (sum, c) => sum + Math.max(0, c.balance),
    0,
  );
  const owingCount = customers.filter((c) => c.balance > 0).length;
  // Count customers created in the last 7 days
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const addedThisWeek = customers.filter(
    (c) => new Date(c.createdAt).getTime() >= weekAgo,
  ).length;
  const counts = profileCounts(customers);
  // Avoid divide-by-zero when the list is empty.
  const total = Math.max(customers.length, 1);
  const retailPct = (counts.Retail / total) * 100;
  const semiPct = (counts["Semi-wholesale"] / total) * 100;
  const bulkPct = (counts["Bulk importer"] / total) * 100;

  // --- carousel state ---
  // index: 0..3 where 3 is the clone of the first slide (seamless loop)
  const [index, setIndex] = useState(0);
  // When false, the next transform jump has no CSS transition (used after clone snap).
  const [animate, setAnimate] = useState(true);
  // Pauses the auto-advance timer (hover or active touch).
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Finger X at touchstart — used to measure swipe distance.
  const touchStartX = useRef<number | null>(null);

  /** Advance one slide. Lands on clone then snaps to 0. */
  const goNext = useCallback(() => {
    setAnimate(true);
    setIndex((i) => (i >= REAL_SLIDES ? 1 : i + 1));
  }, []);

  /** Go to the previous real slide. From the first slide, jump to the last real slide (no left-side clone). */
  const goPrev = useCallback(() => {
    setAnimate(true);
    setIndex((i) => {
      const real = i >= REAL_SLIDES ? 0 : i;
      return real <= 0 ? REAL_SLIDES - 1 : real - 1;
    });
  }, []);

  // After the track finishes sliding onto the clone (index 3), snap to 0 with animation off so the loop feels continuous.
  const handleTransitionEnd = () => {
    if (index >= REAL_SLIDES) {
      setAnimate(false);
      setIndex(0);
    }
  };

  // Auto-advance while not paused; restart cleanly when pause ends.
  useEffect(() => {
    if (paused) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = setInterval(goNext, INTERVAL_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [paused, goNext]);

  // --- manual swipe (touch) ---
  // swipe left → next, swipe right → previous; pauses auto-rotate while dragging.
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) {
      setPaused(false);
      return;
    }

    const distance = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(distance) >= SWIPE_THRESHOLD) {
      // Positive distance = finger moved left → next card (R→L content motion).
      if (distance > 0) goNext();
      else goPrev();
    }

    touchStartX.current = null;
    setPaused(false);
  };

  const handleTouchCancel = () => {
    touchStartX.current = null;
    setPaused(false);
  };

  // Map clone index (3) to indicator 0 so the pill matches the visible card.
  const dotIndex = index >= REAL_SLIDES ? 0 : index;

  // --- mobile/tablet slide bodies (reused; clone reuses owedCard) ---
  const owedCard = (
    <div className="relative h-[133.81px] flex flex-col gap-[6.2px] rounded-[24.81px] px-[20.67px] pb-[22.74px] pt-[20.67px] overflow-hidden bg-secondary-active text-text-inverse">
      <CardRings />
      <p className="relative text-[16px] font-normal leading-[1.3] tracking-[-0.02em] text-background-card">
        Owed to you
      </p>
      <p className="relative text-h3-bold text-text-inverse">
        {formatNaira(totalOwed)}
      </p>
      <p className="relative text-b2-medium text-background-card">
        {owingCount} customer{owingCount === 1 ? "" : "s"} on “book me down”
      </p>
    </div>
  );

  const customersCard = (
    <div className="h-[133.81px] flex flex-col gap-[6.2px] rounded-[24.81px] px-[20.67px] pb-[22.74px] pt-[20.67px] border border-border-default bg-background-main">
      <p className="text-b1-medium text-text-primary">Customers</p>
      <p className="text-h3-bold text-[#101A14]">{customers.length}</p>
      <p className="text-b2-medium text-text-primary">
        {customers.length > 0 ? `${addedThisWeek} added this week` : "None yet"}
      </p>
    </div>
  );

  const profileCard = (
    <div className="h-[133.81px] justify-center flex flex-col gap-[6.2px] rounded-[24.81px] px-[20.67px] pb-[22.74px] pt-[20.67px] border border-background-muted bg-background-muted ">
      <p className="text-b1-medium text-text-primary">By price profile</p>
      <ProfileBar retailPct={retailPct} semiPct={semiPct} bulkPct={bulkPct} />
      <p className="text-b2-regular text-text-primary">
        Retail {counts.Retail} · Semi {counts["Semi-wholesale"]} · Bulk{" "}
        {counts["Bulk importer"]}
      </p>
    </div>
  );

  return (
    <>
      {/* ========== Desktop: three static cards ========== */}
      <div className="hidden gap-6 lg:grid lg:grid-cols-3">
        {/* Owed to you */}
        <div className="relative h-[133.81px] flex flex-col gap-[6.2px] rounded-[24.81px] px-[20.67px] pb-[22.74px] pt-[20.67px] overflow-hidden bg-secondary-active text-text-inverse">
          <CardRings />
          <p className="relative text-[16px] font-normal leading-[1.3] tracking-[-0.02em] text-background-card">
            Owed to you
          </p>
          <p className="relative text-h3-bold text-text-inverse">
            {formatNaira(totalOwed)}
          </p>
          <p className="relative text-b2-medium text-background-card">
            {owingCount} customer{owingCount === 1 ? "" : "s"} on “book me down”
          </p>
        </div>

        {/* Customers */}
        <div className="h-[133.81px] flex flex-col gap-[6.2px] rounded-[24.81px] px-[20.67px] pb-[22.74px] pt-[20.67px] border border-border-default bg-background-main hover:shadow-md">
          <p className="text-b1-medium text-text-primary">Customers</p>
          <p className="text-h3-bold text-[#101A14]">{customers.length}</p>
          <p className="text-b2-medium text-text-primary">
        {customers.length > 0 ? `${addedThisWeek} added this week` : "None yet"}
          </p>
        </div>

        {/* By price profile */}
        <div className="h-[133.81px] justify-center flex flex-col gap-[6.2px] rounded-[24.81px] px-[20.67px] pb-[22.74px] pt-[20.67px] border border-background-muted bg-background-muted hover:shadow-md">
          <p className="text-b1-medium text-text-primary">By price profile</p>
          <ProfileBar
            retailPct={retailPct}
            semiPct={semiPct}
            bulkPct={bulkPct}
          />
          <p className="text-b2-regular text-text-primary">
            Retail {counts.Retail} · Semi {counts["Semi-wholesale"]} · Bulk{" "}
            {counts["Bulk importer"]}
          </p>
        </div>
      </div>

      {/* ========== Mobile / tablet: carousel ========== */}
      <div
        className="lg:hidden"
        // Only pause on hover for a real mouse
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
      >
        {/* Viewport clips the track so only one slide shows */}
        <div className="overflow-hidden">
          <div
            className={`flex ${animate ? "transition-transform duration-500 ease-in-out" : ""}`}
            style={{ transform: `translateX(-${index * 100}%)` }}
            onTransitionEnd={handleTransitionEnd}
          >
            <div className="w-full shrink-0">{owedCard}</div>
            <div className="w-full shrink-0">{customersCard}</div>
            <div className="w-full shrink-0">{profileCard}</div>
            {/* Clone of first slide — seamless loop when advancing past the last */}
            <div className="w-full shrink-0">{owedCard}</div>
          </div>
        </div>

        {/* Pill indicators: active = wide pill, inactive = short dots */}
        <div
          className="mt-2 flex justify-center gap-1.5"
          dir="ltr"
          aria-label="Summary carousel indicator"
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full bg-primary-base transition-all duration-500 ease-in-out ${
                dotIndex === i ? "w-5.5 opacity-100" : "w-1.5 opacity-30"
              }`}
            />
          ))}
        </div>
      </div>
    </>
  );
}
