import type { CSSProperties } from "react";

// Customers Page skeleton, mirrors the header · search · summary · filters · table/list.

type BoneProps = { className: string; delay?: number; style?: CSSProperties };

function Bone({ className, delay = 0, style }: BoneProps) {
  return (
    <div
      className={`animate-pulse bg-background-card motion-reduce:animate-none ${className}`}
      style={{ animationDelay: `${delay}ms`, ...style }}
    />
  );
}

function SummaryCard({
  delay,
  className = "",
}: {
  delay: number;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-[20px] border border-border-subtle bg-white p-4 ${className}`}
    >
      <div className="flex items-center justify-between">
        <Bone delay={delay} className="h-3 w-24 rounded-full" />
        {/* <Bone delay={delay} className="size-8 rounded-full" /> */}
      </div>
      <Bone delay={delay + 75} className="h-7 w-36 rounded-lg" />
      <Bone delay={delay + 150} className="h-3 w-20 rounded-full" />
    </div>
  );
}

const CHIP_WIDTHS = [56, 80, 124, 128, 72];
const NAME_WIDTHS = [128, 96, 144, 112, 136, 104];
const TABLE_COLS = "grid grid-cols-[minmax(0,1.6fr)_1fr_1fr_0.9fr_0.9fr] px-6";

export default function CustomersSkeleton() {
  return (
    <div
      className="flex flex-col lg:gap-6.5"
      role="status"
      aria-busy="true"
      aria-label="Loading customers"
    >
      {/* Header */}
      <div className="hidden items-end justify-between gap-4 lg:flex">
        <div className="flex flex-col gap-2">
          <Bone className="h-3 w-12 rounded-full" />
          <Bone className="h-8 w-40 rounded-lg" />
        </div>
        <Bone className="h-11.5 w-37.5 rounded-full" />
      </div>

      <div className="flex items-center gap-3 pl-14.5 lg:hidden">
        <Bone className="h-8 w-36 rounded-lg" />
        <Bone className="ml-auto size-11.5 rounded-full" />
      </div>

      {/* Mobile search */}
      <Bone
        delay={75}
        className="mt-3.75 h-11 w-full rounded-[14px] md:hidden"
      />

      {/* Summary: carousel on mobile */}
      <div className="mt-5 md:hidden">
        <div className="flex gap-3 overflow-hidden">
          <SummaryCard delay={150} className="w-full shrink-0" />
          {/* <SummaryCard delay={225} className="w-[82%] shrink-0" /> */}
        </div>

        {/* Indicators */}
        <div className="mt-3 flex justify-center gap-1.5">
          <Bone className="h-1.5 w-5 rounded-full" />
          <Bone className="size-1.5 rounded-full" />
          <Bone className="size-1.5 rounded-full" />
        </div>
      </div>

      {/* Summary: grid on larger screens */}
      <div className="mt-5 hidden grid-cols-3 gap-3 md:grid lg:mt-0">
        {[0, 1, 2].map((i) => (
          <SummaryCard key={i} delay={150 + i * 75} />
        ))}
      </div>

      {/* Search + filter chips */}
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:gap-2.5 lg:mt-0">
        <Bone
          delay={300}
          className="hidden h-11 flex-1 rounded-[14px] md:block"
        />
        <div className="flex gap-2 overflow-hidden">
          {CHIP_WIDTHS.map((width, i) => (
            <Bone
              key={width}
              delay={300 + i * 60}
              className="h-11.5 shrink-0 rounded-[14px]"
              style={{ width }}
            />
          ))}
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-[20px] border border-border-subtle bg-white lg:block">
        <div className={`${TABLE_COLS} border-b border-border-subtle py-5`}>
          {[72, 48, 72, 64, 40].map((width, i) => (
            <Bone
              key={i}
              className={`h-3 rounded-full ${i === 4 ? "ml-auto" : ""}`}
              style={{ width }}
            />
          ))}
        </div>
        {NAME_WIDTHS.map((width, row) => {
          const delay = 400 + row * 100;
          return (
            <div
              key={width}
              className={`${TABLE_COLS} items-center py-3.5 last:border-b-0`}
            >
              <div className="flex items-center gap-3">
                <Bone delay={delay} className="size-10 shrink-0 rounded-xl" />
                <Bone
                  delay={delay}
                  className="h-4 rounded-full"
                  style={{ width }}
                />
              </div>
              <Bone delay={delay} className="h-6 w-24 rounded-full" />
              <Bone delay={delay} className="h-4 w-20 rounded-full" />
              <Bone delay={delay} className="h-4 w-16 rounded-full" />
              <Bone delay={delay} className="ml-auto h-4 w-14 rounded-full" />
            </div>
          );
        })}
      </div>

      {/* Mobile list */}
      <div className="mt-5.5 flex flex-col gap-2 border-[0.44px] p-[8.8px] border-border-subtle rounded-3xl lg:hidden">
        {NAME_WIDTHS.slice(0, 4).map((width, i) => {
          const delay = 400 + i * 100;
          return (
            <div
              key={width}
              className="flex items-center gap-3 bg-white px-3.5 py-3 border-b border-border-subtle"
            >
              <Bone delay={delay} className="size-10 shrink-0 rounded-xl " />
              <div className="min-w-0 flex-1 space-y-2">
                <Bone
                  delay={delay}
                  className="h-4 rounded-full"
                  style={{ width }}
                />
                <Bone
                  delay={delay}
                  className="h-3 w-40 max-w-full rounded-full"
                />
              </div>
              <Bone delay={delay} className="h-4 w-14 shrink-0 rounded-full" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
