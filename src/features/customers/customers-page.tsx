import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CUSTOMERS_STORAGE_KEY,
  fetchCustomers,
  saveCustomer,
  type Customer,
} from '@/lib/invoices';
import CustomersHeader from './components/customers-header';
import CustomersSummary from './components/customer-summary';
import {
  CustomersSearch,
  CustomersFilterChips,
} from './components/customer-filters';
import CustomersTable from './components/customers-table';
import CustomersEmpty from './components/customers-empty';
import CustomerDetail from './components/customer-detail';
import NewCustomerForm from './components/customer-form';
import { SAMPLE_CUSTOMERS } from './data/sample-data';
import type {
  CustomerFilter,
  CustomerRecord,
  PriceProfile,
} from './types/customer';
// FREEDOM: Shadcn AlertDialog components for deletion success feedback.
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
// PASTA: Shadcn Pagination components
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const EXTENDED_KEY = 'ojahub-customers-extended';

// PASTA: Page size for the customers table
const PAGE_SIZE = 8;

type View =
  | { name: 'list' }
  | { name: 'detail'; customerId: string }
  | { name: 'form'; customerId?: string };

function readExtended(): CustomerRecord[] {
  try {
    const raw = localStorage.getItem(EXTENDED_KEY);

    // CHANGE: respect explicit empty list so the "No customers yet" state can show
    if (raw !== null) {
      const parsed = JSON.parse(raw) as CustomerRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    /* ignore */
  }

  // First visit only — seed sample data for demos
  return SAMPLE_CUSTOMERS;
}

function writeExtended(list: CustomerRecord[]) {
  localStorage.setItem(EXTENDED_KEY, JSON.stringify(list));
}

/** Keep lib/invoices customer list in sync for Choose Customer dialog. */
async function syncSimpleCustomers(list: CustomerRecord[]) {
  const simple: Customer[] = list.map((c) => ({
    id: c.id,
    name: c.name,
    balance: c.balance,
  }));

  localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(simple));
}

function matchesFilter(c: CustomerRecord, filter: CustomerFilter): boolean {
  switch (filter) {
    case 'owing':
      return c.balance > 0;
    case 'bulk-importer':
      return c.priceProfile === 'Bulk importer';
    case 'semi-wholesale':
      return c.priceProfile === 'Semi-wholesale';
    case 'retail':
      return c.priceProfile === 'Retail';
    default:
      return true;
  }
}

// ---------- phone numbers ----------

// Baltimore: Normalize Nigerian phone numbers so different formats
// can be compared consistently during customer searches.
function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, '');

  // Convert Nigerian international format to local format.
  return digits.startsWith('234') ? `0${digits.slice(3)}` : digits;
}

// // "+2348052147730" -> "08052147730" (how the detail page shows it)
// function toLocalPhone(phone: string) {
//   return normalizePhone(phone);
// }

// // "+2348052147730" -> "0805 214 7730" (how the list shows it)
// function formatPhone(phone: string) {
//   const local = toLocalPhone(phone);
//   return local.length === 11
//     ? `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`
//     : local;
// }

// Baltimore: Remove formatting characters from the search input.
// This allows searches with spaces, hyphens, brackets, or country codes.
function normalizePhoneSearch(search: string) {
  return normalizePhone(search);
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CustomerFilter>('all');
  const [view, setView] = useState<View>({ name: 'list' });
  const [loaded, setLoaded] = useState(false);
  // FREEDOM: Controls the customer deletion success modal.
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  // PASTA: Current page for table pagination
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    let list = readExtended();

    try {
      const fromLib = await fetchCustomers();
      const knownIds = new Set(list.map((c) => c.id));

      for (const c of fromLib) {
        if (!knownIds.has(c.id)) {
          list = [
            ...list,
            {
              id: c.id,
              name: c.name,
              balance: c.balance ?? 0,
              priceProfile: 'Retail' as PriceProfile,
              createdAt: new Date().toISOString(),
            },
          ];
        }
      }
    } catch {
      /* ignore — frontend-only fallback */
    }

    setCustomers(list);
    setLoaded(true);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    // Baltimore: Normalize the search input once before filtering.
    const normalizedSearchPhone = normalizePhoneSearch(search);

    return customers.filter((c) => {
      // Baltimore: Normalize each saved customer phone number before comparison.
      const normalizedCustomerPhone = normalizePhone(c.phone ?? '');

      const matchesSearch =
        term === '' ||
        c.name.toLowerCase().includes(term) ||
        (normalizedSearchPhone !== '' &&
          normalizedCustomerPhone.includes(normalizedSearchPhone));

      return matchesSearch && matchesFilter(c, filter);
    });
  }, [customers, search, filter]);

  // PASTA: Reset to first page whenever search or filter changes
  useEffect(() => {
    setPage(1);
  }, [search, filter]);

  // PASTA: Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const selectedCustomer =
    view.name === 'detail' || view.name === 'form'
      ? (customers.find(
          (c) => c.id === (view as { customerId?: string }).customerId,
        ) ?? null)
      : null;

  // FREEDOM: Delete customer and show success feedback.
  const handleDeleteCustomer = async (customerId: string) => {
    const next = customers.filter((customer) => customer.id !== customerId);

    try {
      // Update extended customer records.
      writeExtended(next);

      // Update invoice customer records.
      await syncSimpleCustomers(next);

      // Update React state.
      setCustomers(next);

      // Clear search and filters.
      setSearch('');
      setFilter('all');

      // FREEDOM: Show success modal only after deletion succeeds.
      setShowDeleteSuccess(true);
    } catch (error) {
      console.error('Failed to delete customer:', error);
    }
  };

  const handleSave = async (payload: {
    name: string;
    phone?: string;
    priceProfile: PriceProfile;
  }) => {
    let next: CustomerRecord[];

    if (view.name === 'form' && view.customerId && selectedCustomer) {
      next = customers.map((c) =>
        c.id === view.customerId
          ? {
              ...c,
              name: payload.name,
              phone: payload.phone,
              priceProfile: payload.priceProfile,
            }
          : c,
      );
    } else {
      const id = payload.name
        .split(/\s+/)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
        .concat(String(Date.now()).slice(-3));

      const created: CustomerRecord = {
        id,
        name: payload.name,
        phone: payload.phone,
        priceProfile: payload.priceProfile,
        balance: 0,
        lastBought: undefined,
        boughtThisYear: 0,
        invoiceCount: 0,
        createdAt: new Date().toISOString(),
        history: [],
      };

      next = [created, ...customers];

      await saveCustomer({ id: created.id, name: created.name });
    }

    writeExtended(next);
    await syncSimpleCustomers(next);
    setCustomers(next);
    setView({ name: 'list' });
  };

  // Detail view
  if (view.name === 'detail' && selectedCustomer) {
    return (
      <CustomerDetail
        customer={selectedCustomer}
        onBack={() => setView({ name: 'list' })}
        onEdit={() =>
          setView({ name: 'form', customerId: selectedCustomer.id })
        }
        // FREEDOM: Connect the confirmation modal to the actual deletion handler.
        onDelete={() => handleDeleteCustomer(selectedCustomer.id)}
      />
    );
  }

  // New / edit form
  if (view.name === 'form') {
    return (
      <NewCustomerForm
        initial={selectedCustomer}
        onBack={() =>
          selectedCustomer
            ? setView({ name: 'detail', customerId: selectedCustomer.id })
            : setView({ name: 'list' })
        }
        onSave={handleSave}
      />
    );
  }

  // List view
  const isEmpty = loaded && customers.length === 0;

  return (
    <div className="flex flex-col lg:gap-6.5">
      {/* FREEDOM: Customer deletion success modal. */}
      <AlertDialog open={showDeleteSuccess} onOpenChange={setShowDeleteSuccess}>
        <AlertDialogContent className="max-w-100 rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-h4-bold text-text-primary ">
              Customer deleted
            </AlertDialogTitle>

            <AlertDialogDescription className="text-b1-medium text-text-secondary">
              Customer's history permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => {
                // FREEDOM: Close success modal and return to customers list.
                setShowDeleteSuccess(false);
                setView({ name: 'list' });
              }}
              className="px-4 py-3 rounded-[60px] bg-primary-base text-h5-semibold text-text-inverse hover:bg-primary-hover sm:w-auto"
            >
              Done
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex flex-col gap-3.75 lg:gap-4.5">
        <CustomersHeader onAdd={() => setView({ name: 'form' })} />
      </div>

      {isEmpty ? (
        <div className="mt-[19.73px] lg:mt-0">
          <CustomersEmpty onAdd={() => setView({ name: 'form' })} />
        </div>
      ) : (
        <>
          <CustomersSearch
            search={search}
            onSearchChange={setSearch}
            className="md:hidden mt-3.75 "
          />

          <div className="mt-[19.73px] lg:mt-0">
            <CustomersSummary customers={customers} />
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-2.5 ">
            <CustomersSearch
              search={search}
              onSearchChange={setSearch}
              className="hidden min-w-px md:flex md:flex-1 mt-[16.19px] lg:mt-0 "
            />

            <div className="mt-[16.19px] lg:mt-0">
              <CustomersFilterChips
                filter={filter}
                onFilterChange={setFilter}
                customers={customers}
              />
            </div>
          </div>

          <div className="mt-5.5 lg:mt-0">
            {/* PASTA: Pass only the current page of customers */}
            <CustomersTable
              customers={paginated}
              onSelect={(c) => setView({ name: "detail", customerId: c.id })}
              // Resets both search and filter when clearing the empty state.
              onClearFilters={() => {
                setSearch('');
                setFilter('all');
              }}
            />
          </div>

          {/* PASTA: Shadcn pagination controls (only when more than one page) */}
          {filtered.length > PAGE_SIZE && (
            <Pagination className="mt-4">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setPage((p) => Math.max(1, p - 1));
                    }}
                    aria-disabled={currentPage <= 1}
                    className={
                      currentPage <= 1 ? "pointer-events-none opacity-50" : undefined
                    }
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        href="#"
                        isActive={pageNum === currentPage}
                        onClick={(e) => {
                          e.preventDefault();
                          setPage(pageNum);
                        }}
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setPage((p) => Math.min(totalPages, p + 1));
                    }}
                    aria-disabled={currentPage >= totalPages}
                    className={
                      currentPage >= totalPages
                        ? "pointer-events-none opacity-50"
                        : undefined
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}