import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  FileText,
  ChevronRight,
  ChevronLeft,
  X,
  Receipt,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import {
  invoiceLabel,
  shortReference,
  useInvoices,
  useInvoicesSummary,
  type ApiInvoice,
  type InvoiceLabel,
  type InvoicesFilter,
} from '@/api/invoices/invoicesApi';
import { formatNaira, koboToNaira } from '@/lib/money';

const INVOICES_PER_PAGE = 10;

// one tab per server filter; Drafts uses `status`, the rest use `filter`
const TABS: { label: string; filter?: InvoicesFilter; status?: 'draft' }[] = [
  { label: 'All', filter: 'all' },
  { label: 'Waiting', filter: 'waiting' },
  { label: 'Part-paid', filter: 'part_paid' },
  { label: 'Paid', filter: 'paid' },
  { label: 'Owing', filter: 'owing' },
  { label: 'Drafts', status: 'draft' },
];

type Tab = (typeof TABS)[number];

const statusStyles: Record<InvoiceLabel, string> = {
  Draft: 'bg-background-muted text-text-tertiary',
  Waiting: 'bg-background-muted text-text-secondary',
  'Booked down': 'bg-secondary-base/15 text-secondary-base',
  'Part-paid': 'bg-primary-subtle text-primary-base',
  Paid: 'bg-success-light text-success-base',
};

const statusDots: Record<InvoiceLabel, string> = {
  Draft: 'bg-text-tertiary',
  Waiting: 'bg-text-tertiary',
  'Booked down': 'bg-secondary-base',
  'Part-paid': 'bg-primary-base',
  Paid: 'bg-success-base',
};

function StatusBadge({ status }: { status: InvoiceLabel }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status]}`}
    >
      <span className={`size-1.5 rounded-full ${statusDots[status]}`} />
      {status}
    </span>
  );
}

function CustomerAvatar({
  name,
  small = false,
}: {
  name: string;
  small?: boolean;
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Alternate between the green and tan avatar styles from Figma.
  const tone =
    name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) % 2 === 0
      ? 'bg-primary-subtle text-primary-base'
      : 'bg-secondary-base/15 text-secondary-base';

  return (
    <div
      className={`grid flex-none place-items-center font-bold ${
        small ? 'size-7 rounded-lg text-[10px]' : 'size-10 rounded-xl text-xs'
      } ${tone}`}
    >
      {initials || 'CU'}
    </div>
  );
}

// "Swiss Voile ×12, Ankara ×3"
const itemsSummary = (invoice: ApiInvoice) =>
  invoice.items
    .map((item) => `${item.productName} ×${item.quantity}`)
    .join(', ');

// "Today", "Yesterday" or "28 Dec 2026", in the trader's own time
function dayLabel(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
  });

export default function InvoicesPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState(''); // what is in the box
  const [search, setSearch] = useState(''); // what we ask the server for
  const [tab, setTab] = useState<Tab>(TABS[0]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  // ask the server 400 ms after the last key press, from page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchTerm);
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const {
    data: invoiceData,
    isPending: isLoading,
    isError: hasError,
    refetch,
  } = useInvoices({
    page: currentPage,
    limit: INVOICES_PER_PAGE,
    search,
    filter: tab.filter,
    status: tab.status,
  });

  const { data: summary } = useInvoicesSummary();

  const invoices = useMemo(() => invoiceData?.invoices ?? [], [invoiceData]);
  const totalInvoices = invoiceData?.pagination.total ?? 0;
  const totalPages = Math.max(1, invoiceData?.pagination.totalPages ?? 1);

  const firstInvoiceNumber =
    totalInvoices === 0 ? 0 : (currentPage - 1) * INVOICES_PER_PAGE + 1;
  const lastInvoiceNumber = Math.min(
    currentPage * INVOICES_PER_PAGE,
    totalInvoices,
  );

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, 'ellipsis' as const, totalPages];
    }

    if (currentPage >= totalPages - 2) {
      return [
        1,
        'ellipsis' as const,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      'ellipsis' as const,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      'ellipsis' as const,
      totalPages,
    ];
  }, [currentPage, totalPages]);

  // Group only the current page's invoices by day for the mobile list.
  const groupedInvoices = useMemo(() => {
    const groups: Array<{ day: string; items: ApiInvoice[] }> = [];

    invoices.forEach((invoice) => {
      const day = dayLabel(invoice.createdAt);
      const group = groups.find((item) => item.day === day);

      if (group) {
        group.items.push(invoice);
      } else {
        groups.push({ day, items: [invoice] });
      }
    });

    return groups;
  }, [invoices]);

  const hasFilters = Boolean(searchTerm) || tab.label !== 'All';

  const chooseTab = (next: Tab) => {
    setTab(next);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    chooseTab(TABS[0]);
  };

  // money received today, from GET /api/invoices/summary
  const cards = [
    { label: 'Received today', value: summary?.receivedToday },
    { label: 'Transfers verified today', value: summary?.verifiedTransfers },
    { label: 'Cash and POS today', value: summary?.cashAndPos },
  ];

  return (
    // A div, not <main>: the dashboard layout already wraps every page in <main>
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 bg-background-main">
      {/* Page heading */}
      <header className="flex items-center justify-between gap-4">
        <h1 className="min-w-0 truncate text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Invoices
        </h1>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={() => setShowMobileSearch((current) => !current)}
            aria-label={showMobileSearch ? 'Hide search' : 'Show search'}
            aria-expanded={showMobileSearch}
            className="grid size-10 place-items-center rounded-full border border-border-default bg-background-main text-text-primary transition hover:bg-background-muted"
          >
            <Search size={18} />
          </button>

          <Link
            to="/invoices/new"
            aria-label="New invoice"
            className="grid size-10 place-items-center rounded-full bg-primary-base text-text-inverse shadow-sm transition hover:bg-primary-hover"
          >
            <Plus size={20} />
          </Link>
        </div>

        {/* Desktop action */}
        <Link
          to="/invoices/new"
          className="hidden h-10 items-center gap-2 rounded-full bg-primary-base px-4 text-sm font-semibold text-text-inverse shadow-sm transition hover:bg-primary-hover sm:inline-flex"
        >
          <Plus size={16} />
          New Invoice
        </Link>
      </header>

      {/* Summary cards: the first keeps the dark style */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {cards.map((card, index) => (
          <div
            key={card.label}
            className={`relative min-w-0 overflow-hidden rounded-2xl p-5 sm:p-6 ${
              index === 0
                ? 'bg-primary-active text-text-inverse'
                : index === 1
                  ? 'bg-secondary-base/15'
                  : 'col-span-2 border border-border-default bg-background-main md:col-span-1'
            }`}
          >
            {index === 0 && (
              <>
                <div className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full border border-text-inverse/10" />
                <div className="pointer-events-none absolute -right-3 -top-10 size-28 rounded-full border border-text-inverse/10" />
              </>
            )}

            <span
              className={`relative block text-xs font-medium ${
                index === 0
                  ? 'text-text-secondary-inverse'
                  : 'text-text-secondary'
              }`}
            >
              {card.label}
            </span>

            <p
              className={`relative mt-2 text-xl font-bold tracking-tight wrap-anywhere sm:text-2xl ${
                index === 0 ? '' : 'text-text-primary'
              }`}
            >
              {card.value
                ? formatNaira(koboToNaira(card.value.amountKobo))
                : '—'}
            </p>

            <span
              className={`relative mt-4 block text-xs ${
                index === 0
                  ? 'text-text-secondary-inverse'
                  : 'text-text-tertiary'
              }`}
            >
              {card.value
                ? `${card.value.count} ${card.value.count === 1 ? 'payment' : 'payments'}`
                : 'Loading…'}
            </span>
          </div>
        ))}
      </section>

      {/* Search and status filters */}
      <section className="flex min-w-0 flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-center">
        {/* Search */}
        <div
          className={`${
            showMobileSearch ? 'block' : 'hidden'
          } relative min-w-0 flex-1 sm:block`}
        >
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary"
          />

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search invoice number, customer or phone..."
            aria-label="Search invoices"
            className="h-10 w-full rounded-xl border border-transparent bg-background-card pl-11 pr-10 text-sm text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-primary-base focus:bg-background-main focus:ring-2 focus:ring-primary-base/10"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-text-tertiary transition hover:bg-background-muted"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="min-w-0 xl:flex-none">
          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((item) => {
              const active = tab.label === item.label;

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => chooseTab(item)}
                  aria-pressed={active}
                  className={`inline-flex h-9 flex-none items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition sm:h-8 sm:px-3.5 sm:text-xs ${
                    active
                      ? 'border-primary-base bg-primary-base text-text-inverse'
                      : 'border-border-default bg-background-main text-text-secondary hover:border-primary-base/50'
                  }`}
                >
                  {item.label}

                  {/* the server counts only the open tab */}
                  {active && !isLoading && (
                    <span className="text-xs text-text-inverse/75">
                      {totalInvoices}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Invoice results */}
      <section className="overflow-hidden rounded-2xl border border-border-default bg-background-main sm:rounded-3xl">
        {/* Results heading */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-default bg-background-main px-4 py-5 sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-text-primary sm:text-lg">
              {tab.label === 'All' ? 'All invoices' : `${tab.label} invoices`}
            </h2>

            <p className="mt-1 text-xs text-text-tertiary sm:text-sm">
              Your recent customer transactions
            </p>
          </div>

          <span className="rounded-full bg-background-muted px-4 py-2 text-xs font-medium text-text-secondary">
            {totalInvoices} {totalInvoices === 1 ? 'result' : 'results'}
          </span>
        </div>

        {isLoading ? (
          <div className="flex min-h-52 items-center justify-center bg-background-main">
            <div className="text-center">
              <div className="mx-auto size-8 animate-spin rounded-full border-2 border-border-default border-t-primary-base" />

              <p className="mt-3 text-sm text-text-tertiary">
                Loading invoices...
              </p>
            </div>
          </div>
        ) : hasError ? (
          <div className="flex min-h-52 flex-col items-center justify-center bg-background-main px-5 text-center">
            <FileText size={30} className="text-text-tertiary" />

            <p className="mt-3 text-base font-semibold text-text-primary">
              Unable to load invoices
            </p>

            <p className="mt-1 text-sm text-text-tertiary">
              Please check your connection and try again.
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-full bg-primary-base px-5 py-2.5 text-sm font-semibold text-text-inverse transition hover:bg-primary-hover"
            >
              Try again
            </button>
          </div>
        ) : invoices.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center bg-background-main px-5 text-center">
            <div className="grid size-14 place-items-center rounded-2xl bg-background-muted">
              <Receipt size={23} className="text-text-tertiary" />
            </div>

            <p className="mt-4 text-base font-semibold text-text-primary">
              No invoices found
            </p>

            <p className="mt-1 max-w-xs text-sm leading-6 text-text-tertiary">
              {search
                ? 'Try searching with another customer, phone or invoice number.'
                : 'There are no invoices in this category yet.'}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-primary-base hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop invoice table */}
            <div className="hidden md:block">
              <table className="w-full table-fixed bg-background-main text-left">
                <thead>
                  <tr className="border-b border-border-subtle text-xs font-medium text-text-secondary">
                    <th className="w-36 px-4 py-3.5 xl:px-5">Invoice</th>
                    <th className="px-4 py-3.5 xl:px-5">Customer</th>
                    <th className="hidden px-4 py-3.5 xl:table-cell xl:px-5">
                      Items
                    </th>
                    <th className="w-36 px-4 py-3.5 xl:px-5">Date</th>
                    <th className="w-32 px-4 py-3.5 xl:px-5">Amount</th>
                    <th className="w-40 px-4 py-3.5 xl:px-5">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border-subtle">
                  {invoices.map((invoice) => (
                    <tr
                      key={invoice._id}
                      onClick={() => navigate(`/invoices/${invoice._id}`)}
                      className="bg-background-main
                      text-sm font-medium
                      cursor-pointer text-text-secondary hover:text-primary-base transition hover:bg-background-card"
                    >
                      <td className="truncate px-4 py-4 xl:px-5">
                        {shortReference(invoice.invoiceReference)}
                      </td>

                      <td className="px-4 py-4 xl:px-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <CustomerAvatar name={invoice.customerName} small />

                          <span className="min-w-0 truncate text-sm font-medium text-text-primary">
                            {invoice.customerName}
                          </span>
                        </div>
                      </td>

                      <td className="hidden px-4 py-4 xl:table-cell xl:px-5">
                        <span className="block truncate text-sm text-text-secondary">
                          {itemsSummary(invoice)}
                        </span>
                      </td>

                      <td className="truncate px-4 py-4 text-sm text-text-secondary xl:px-5">
                        {dayLabel(invoice.createdAt)}{' '}
                        {timeLabel(invoice.createdAt)}
                      </td>

                      <td className="truncate px-4 py-4 text-sm font-bold text-text-primary xl:px-5">
                        {formatNaira(koboToNaira(invoice.amountKobo))}
                      </td>

                      <td className="px-4 py-4 xl:px-5">
                        <StatusBadge status={invoiceLabel(invoice)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile invoice list grouped by day */}
            <div className="bg-background-main px-4 sm:px-6 md:hidden">
              {groupedInvoices.map((group) => (
                <div key={group.day}>
                  <p className="pb-2 pt-3 text-sm font-semibold text-text-secondary">
                    {group.day}
                  </p>

                  <div className="divide-y divide-border-subtle">
                    {group.items.map((invoice) => (
                      <Link
                        key={invoice._id}
                        to={`/invoices/${invoice._id}`}
                        className="flex items-center gap-3 bg-background-main py-4 transition active:bg-background-card"
                      >
                        <CustomerAvatar name={invoice.customerName} />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-text-primary">
                            {invoice.customerName}
                          </p>

                          <p className="mt-1 text-xs text-text-tertiary">
                            {shortReference(invoice.invoiceReference)} ·{' '}
                            {timeLabel(invoice.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-none flex-col items-end gap-2">
                          <span className="text-sm font-bold text-text-primary">
                            {formatNaira(koboToNaira(invoice.amountKobo))}
                          </span>

                          <StatusBadge status={invoiceLabel(invoice)} />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-border-default bg-background-main px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-text-secondary sm:text-sm">
                Showing{' '}
                <span className="font-semibold text-text-primary">
                  {firstInvoiceNumber}-{lastInvoiceNumber}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-text-primary">
                  {totalInvoices}
                </span>{' '}
                invoices
              </p>

              <nav
                aria-label="Invoice pagination"
                className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-end"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border-default px-3 text-xs font-semibold text-text-secondary transition hover:border-primary-base hover:text-primary-base disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border-default disabled:hover:text-text-secondary"
                >
                  <ChevronLeft size={15} />
                  <span className="hidden sm:inline">Previous</span>
                </button>

                {pageNumbers.map((page, index) =>
                  page === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${index}`}
                      aria-hidden="true"
                      className="grid size-9 place-items-center text-sm text-text-tertiary"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      aria-label={`Go to page ${page}`}
                      aria-current={currentPage === page ? 'page' : undefined}
                      className={`grid size-9 place-items-center rounded-lg border text-xs font-semibold transition ${
                        currentPage === page
                          ? 'border-primary-base bg-primary-base text-text-inverse'
                          : 'border-border-default bg-background-main text-text-secondary hover:border-primary-base hover:text-primary-base'
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border-default px-3 text-xs font-semibold text-text-secondary transition hover:border-primary-base hover:text-primary-base disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border-default disabled:hover:text-text-secondary"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight size={15} />
                </button>
              </nav>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
