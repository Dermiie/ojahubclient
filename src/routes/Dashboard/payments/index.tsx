import { ChevronLeft, Landmark, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import {
  usePaymentSummary,
  usePayments,
  type Payment,
  type PaymentFilter,
} from "@/api/payments/paymentsApi";

import EmptyState from "./components/EmptyState";
import Pagination from "./components/Pagination";
import SummaryCards from "./components/SummaryCards";
import {
  Avatar,
  MethodIcon,
  MethodLabel,
  StatusPill,
  dayLabel,
  formatMoney,
  formatTime,
} from "./components/shared";
import PaymentDetail from "./detail";

const FILTERS: { label: string; value: PaymentFilter }[] = [
  { label: "All", value: "All" },
  { label: "Transfers", value: "Transfer" },
  { label: "Cash", value: "Cash" },
  { label: "Card", value: "Card" },
];

const DEFAULT_LIMIT = 10;

const groupByDay = (payments: Payment[]): [string, Payment[]][] => {
  const map = new Map<string, Payment[]>();
  for (const p of payments) {
    const key = dayLabel(p.paidAt);
    map.set(key, [...(map.get(key) ?? []), p]);
  }
  return [...map.entries()];
};

const PaymentsList = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.max(1, Number(searchParams.get("limit")) || DEFAULT_LIMIT);

  const [method, setMethod] = useState<PaymentFilter>("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const list = usePayments({ page, limit, method, search: debouncedSearch });
  const summary = usePaymentSummary();

  const payments = list.data?.items ?? [];
  const total = list.data?.total ?? 0;
  const totalPages = list.data?.totalPages ?? 1;
  const filtering = method !== "All" || debouncedSearch.trim() !== "";
  const isEmpty = !list.isPending && !list.isError && total === 0 && !filtering;

  const updateParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    setSearchParams(next);
  };

  const goToPage = (p: number) => {
    updateParams({ page: p === 1 ? null : String(p) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const changeMethod = (value: PaymentFilter) => {
    setMethod(value);
    updateParams({ page: null });
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    updateParams({ page: null });
  };

  const open = (id: string) => updateParams({ payment: id });

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 md:hidden">
        <button type="button" aria-label="Back" onClick={() => navigate(-1)}>
          <ChevronLeft className="size-5 text-text-primary" />
        </button>
        <h1 className="text-b1-medium text-text-primary">Payments</h1>
      </div>

      <div className="hidden items-start justify-between md:flex">
        <div>
          <p className="text-b4-medium text-text-secondary">Money</p>
          <h1 className="text-h5-semibold text-text-primary">Payments</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate("/settings")}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-border-default bg-background-main px-4 text-b3-medium text-text-primary hover:bg-background-card"
        >
          <Landmark className="size-4 text-icon-grey" />
          Payout account
        </button>
      </div>

      {isEmpty && <EmptyState />}

      {list.isError && (
        <div className="py-16 text-center">
          <p className="text-b2-regular text-text-secondary">Couldn't load payments.</p>
          <button
            type="button"
            onClick={() => list.refetch()}
            className="mt-2 text-b2-medium text-primary-base underline"
          >
            Try again
          </button>
        </div>
      )}

      {!isEmpty && !list.isError && (
        <>
          <SummaryCards summary={summary.data} loading={summary.isPending} />

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="hidden h-10 flex-1 items-center gap-2 rounded-lg bg-background-card px-3 md:flex">
              <Search className="size-4 text-text-tertiary" />
              <input
                value={search}
                onChange={(e) => changeSearch(e.target.value)}
                placeholder="Search name or phone"
                className="w-full bg-transparent text-b3-regular outline-none placeholder:text-text-tertiary"
              />
            </label>
            <div className="flex gap-2 overflow-x-auto">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => changeMethod(f.value)}
                  className={`h-9 min-w-16 rounded-full border px-4 text-b3-medium whitespace-nowrap transition-colors md:min-w-24 ${
                    method === f.value
                      ? "border-primary-base bg-primary-base text-text-inverse"
                      : "border-border-default bg-background-main text-text-primary hover:bg-background-card"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {list.isPending && (
            <p className="py-12 text-center text-b2-regular text-text-secondary">Loading payments…</p>
          )}

          {!list.isPending && payments.length === 0 && (
            <p className="py-12 text-center text-b2-regular text-text-secondary">
              No payments match your search.
            </p>
          )}

          {payments.length > 0 && (
            <>
              <div className="hidden overflow-hidden rounded-2xl border border-border-subtle md:block">
                <div className="grid grid-cols-[2fr_1fr_1fr_1.2fr_1fr_1fr] px-4 py-3 text-b4-medium text-text-secondary">
                  <span>From</span>
                  <span>Method</span>
                  <span>Invoice</span>
                  <span>Time</span>
                  <span>Status</span>
                  <span className="text-right">Amount</span>
                </div>
                {payments.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => open(p.id)}
                    className="grid w-full grid-cols-[2fr_1fr_1fr_1.2fr_1fr_1fr] items-center border-t border-border-subtle px-4 py-3 text-left hover:bg-background-card/60"
                  >
                    <span className="flex items-center gap-3">
                      <Avatar initials={p.customerInitials} />
                      <span className="text-b3-medium text-text-primary">{p.customerName}</span>
                    </span>
                    <MethodLabel method={p.method} />
                    <span className="text-b3-regular text-text-secondary">{p.invoiceNumber}</span>
                    <span className="text-b3-regular text-text-secondary">
                      {dayLabel(p.paidAt)} {formatTime(p.paidAt)}
                    </span>
                    <span>
                      <StatusPill status={p.status} />
                    </span>
                    <span className="text-right text-b3-medium text-success-base">
                      +{formatMoney(p.amount)}
                    </span>
                  </button>
                ))}
              </div>

              <div className="space-y-3 md:hidden">
                {groupByDay(payments).map(([day, items]) => (
                  <section key={day}>
                    <h3 className="mb-1 text-b4-medium text-text-secondary">{day}</h3>
                    <ul>
                      {items.map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => open(p.id)}
                            className="flex w-full items-center gap-3 py-2.5 text-left"
                          >
                            <Avatar initials={p.customerInitials} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-b3-medium text-text-primary">
                                {p.customerName}
                              </span>
                              <span className="flex items-center gap-1 text-b4-medium text-text-secondary">
                                <MethodIcon method={p.method} className="size-3" />
                                {p.method} . {formatTime(p.paidAt)}
                              </span>
                            </span>
                            <span className="text-b3-medium text-success-base">
                              +{formatMoney(p.amount)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>

              <Pagination
                page={list.data?.page ?? page}
                totalPages={totalPages}
                total={total}
                limit={limit}
                onPageChange={goToPage}
              />
            </>
          )}
        </>
      )}
    </div>
  );
};

const index = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paymentId = searchParams.get("payment");

  if (!paymentId) return <PaymentsList />;

  const closeDetail = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("payment");
    setSearchParams(next);
  };

  return <PaymentDetail id={paymentId} onBack={closeDetail} />;
};

export default index;
