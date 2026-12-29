import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import StatusBadge from './status-badge';
import {
  formatTransferItems,
  formatTransferTime,
  newestFirst,
} from './transfer-utils';
import type { Transfer, TransferStatus } from '@/api/transfers/transfersApi';

type Filter = 'all' | TransferStatus;

const FILTERS: { value: Filter; label: string; showCount: boolean }[] = [
  { value: 'all', label: 'All', showCount: false },
  { value: 'pending', label: 'Pending', showCount: true },
  { value: 'in_transit', label: 'In transit', showCount: true },
  { value: 'received', label: 'Received', showCount: false },
];

// The big beige card at the top for transfers that are on the way
function InTransitCard({ transfer }: { transfer: Transfer }) {
  return (
    <Link
      to={`/transfers/${transfer.id}`}
      className="block rounded-2xl bg-[#F8EFE4] p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-b3-regular text-[#8A5A2B]">
          {transfer.code} · {formatTransferTime(transfer.createdAt)}
        </p>
        <StatusBadge status="in_transit" />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-b3-regular text-[#8A5A2B]">From</p>
          <p className="mt-1 text-b1-medium font-semibold text-text-primary">
            {transfer.from}
          </p>
        </div>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background-main text-[#B7793A]">
          <ArrowRight size={16} aria-hidden="true" />
        </span>

        <div className="text-right">
          <p className="text-b3-regular text-[#8A5A2B]">To</p>
          <p className="mt-1 text-b1-medium font-semibold text-text-primary">
            {transfer.to}
          </p>
        </div>
      </div>

      <p className="mt-3 text-b3-regular text-[#B7793A]">
        {formatTransferItems(transfer)}
      </p>
    </Link>
  );
}

// A normal row in the list (pending or received)
function TransferListCard({ transfer }: { transfer: Transfer }) {
  return (
    <Link
      to={`/transfers/${transfer.id}`}
      className="block rounded-2xl border border-border-subtle bg-background-main p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-b3-regular text-text-tertiary">
          {transfer.code} · {formatTransferTime(transfer.createdAt)}
        </p>
        <StatusBadge
          status={transfer.status}
          className={
            transfer.status === 'pending'
              ? 'bg-background-muted px-2.5 py-1'
              : ''
          }
        />
      </div>

      <p className="mt-3 flex flex-wrap items-center gap-2 text-b1-medium font-semibold text-text-primary">
        <span>{transfer.from}</span>
        <ArrowRight
          size={14}
          aria-hidden="true"
          className="shrink-0 text-[#B7793A]"
        />
        <span className="sr-only">to</span>
        <span>{transfer.to}</span>
      </p>

      <p className="mt-2 text-b3-regular text-text-tertiary">
        {formatTransferItems(transfer)}
      </p>
    </Link>
  );
}

interface TransfersMobileProps {
  transfers: Transfer[];
  isLoading?: boolean;
}

export default function TransfersMobile({
  transfers,
  isLoading = false,
}: TransfersMobileProps) {
  const [filter, setFilter] = useState<Filter>('all');

  // Transfers on the way always sit at the top as big beige cards.
  // "All" lists the rest, so an in-transit transfer is not shown twice.
  const inTransit = transfers
    .filter((transfer) => transfer.status === 'in_transit')
    .sort(newestFirst);
  const listed = transfers
    .filter((transfer) =>
      filter === 'all'
        ? transfer.status !== 'in_transit'
        : transfer.status === filter,
    )
    .sort(newestFirst);

  const hasInTransit = !isLoading && inTransit.length > 0;

  return (
    <div>
      {hasInTransit && (
        <div className="mb-4 flex flex-col gap-3">
          {inTransit.map((transfer) => (
            <InTransitCard key={transfer.id} transfer={transfer} />
          ))}
        </div>
      )}

      {/* Filter chips */}
      <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FILTERS.map(({ value, label, showCount }) => {
          const isActive = filter === value;
          const count = transfers.filter(
            (transfer) => transfer.status === value,
          ).length;

          return (
            <button
              key={value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setFilter(value)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[13px] font-medium ${
                isActive
                  ? 'border-primary-base bg-primary-base text-text-inverse'
                  : 'border-border-default bg-background-main text-text-primary'
              }`}
            >
              {label}
              {showCount && !isLoading ? ` · ${count}` : ''}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {isLoading ? (
          <>
            <div className="h-28 animate-pulse rounded-2xl bg-background-card" />
            <div className="h-24 animate-pulse rounded-2xl bg-background-card" />
          </>
        ) : listed.length === 0 ? (
          <p className="py-10 text-center text-b2-regular text-text-tertiary">
            No transfers here yet.
          </p>
        ) : (
          listed.map((transfer) => (
            <TransferListCard key={transfer.id} transfer={transfer} />
          ))
        )}
      </div>
    </div>
  );
}
