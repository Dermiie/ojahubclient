import type { PaymentsSummary } from "@/api/payments/paymentsApi";

import { Rings, formatCompact, formatMoney } from "./shared";

const Skeleton = () => <div className="mt-2 h-7 w-28 animate-pulse rounded bg-black/10" />;

const SummaryCards = ({ summary, loading }: { summary?: PaymentsSummary; loading: boolean }) => {
  const total = summary?.receivedToday || 1;
  const pct = (n: number) => `${((n / total) * 100).toFixed(1)}%`;

  return (
    <section className="grid gap-3 md:grid-cols-[1.15fr_1fr_1fr]">
      <div className="relative overflow-hidden rounded-2xl bg-[#16472b] p-4 text-white">
        <Rings />
        <p className="relative text-b3-regular text-text-secondary-inverse">Received today</p>
        {loading || !summary ? (
          <Skeleton />
        ) : (
          <>
            <p className="relative mt-1 text-h4-bold">{formatMoney(summary.receivedToday)}</p>
            <div className="relative mt-3 flex h-1.5 gap-1 overflow-hidden rounded-full">
              <span className="rounded-full bg-[#dbe6df]" style={{ width: pct(summary.transfersAmount) }} />
              <span className="rounded-full bg-secondary-base" style={{ width: pct(summary.cashAmount) }} />
              <span className="rounded-full bg-[#eef2ef]" style={{ width: pct(summary.cardAmount) }} />
            </div>
            <div className="relative mt-2 flex justify-between text-b4-medium text-text-secondary-inverse md:hidden">
              <span>Transfers {formatCompact(summary.transfersAmount)}</span>
              <span>Cash {formatCompact(summary.cashAmount)}</span>
              <span>Card {formatCompact(summary.cardAmount)}</span>
            </div>
          </>
        )}
      </div>

      <div className="hidden rounded-2xl border border-border-subtle bg-background-main p-4 md:block">
        <p className="text-b3-regular text-text-secondary">Verified transfers</p>
        {loading || !summary ? (
          <Skeleton />
        ) : (
          <>
            <p className="mt-1 text-h4-bold text-text-primary">{summary.verifiedTransfersCount} today</p>
            <p className="mt-1 text-b4-medium text-text-secondary">
              {formatMoney(summary.verifiedTransfersAmount)} · no alerts to check
            </p>
          </>
        )}
      </div>

      <div className="hidden rounded-2xl bg-[#f8f0e7] p-4 md:block">
        <p className="text-b3-regular text-[#a8743f]">Cash and card transfers</p>
        {loading || !summary ? (
          <Skeleton />
        ) : (
          <>
            <p className="mt-1 text-h4-bold text-text-primary">{formatMoney(summary.cashAndCardAmount)}</p>
            <p className="mt-1 text-b4-medium text-[#a8743f]">Recorded by you or paid by card</p>
          </>
        )}
      </div>
    </section>
  );
};

export default SummaryCards;
