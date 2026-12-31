import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useCustomers } from "@/api/customers/customersApi";
import { CUSTOMERS_STORAGE_KEY, type Customer } from "@/lib/invoices";
import CustomersHeader from "./components/customers-header";
import CustomersSummary from "./components/customer-summary";
import {
  CustomersSearch,
  CustomersFilterChips,
} from "./components/customer-filters";
import CustomersTable from "./components/customers-table";
import CustomersEmpty from "./components/customers-empty";
import CustomersSkeleton from "./components/customer-skeleton";
import type { CustomerFilter, CustomerRecord } from "./types/customer";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

// Page size for the customers table
const PAGE_SIZE = 8;

// Fetch one large page so search, filters and summary keep working
const LIST_PARAMS = { pageSize: 100 };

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
    case "owing":
      return c.balance > 0;
    case "bulk-importer":
      return c.priceProfile === "Bulk importer";
    case "semi-wholesale":
      return c.priceProfile === "Semi-wholesale";
    case "retail":
      return c.priceProfile === "Retail";
    default:
      return true;
  }
}

// ---------- phone numbers ----------
// Normalize Nigerian phone numbers so different formats
function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  // Convert Nigerian international format to local format.
  return digits.startsWith("234") ? `0${digits.slice(3)}` : digits;
}

// This allows searches with spaces, hyphens, brackets, or country codes.
function normalizePhoneSearch(search: string) {
  return normalizePhone(search);
}

export default function CustomersPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { data, isPending, isError, refetch } = useCustomers(LIST_PARAMS);
  const customers = useMemo(
    () => (data?.customers ?? []) as CustomerRecord[],
    [data],
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CustomerFilter>("all");
  const [minWaitDone, setMinWaitDone] = useState(() => Boolean(data));
  const [page, setPage] = useState(1);

  const showDeleteSuccess = Boolean(location.state?.customerDeleted);
  const closeDeleteSuccess = () =>
    navigate("/customers", { replace: true, state: null });

  // Keep the invoice "Choose Customer" dialog in sync
  useEffect(() => {
    if (data) void syncSimpleCustomers(customers);
  }, [data, customers]);

  // 2s minimum display time
  useEffect(() => {
    const t = window.setTimeout(() => setMinWaitDone(true), 2000);
    return () => window.clearTimeout(t);
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    // Normalize the search input once before filtering.
    const normalizedSearchPhone = normalizePhoneSearch(search);

    return customers.filter((c) => {
      // Normalize each saved customer phone number before comparison.
      const normalizedCustomerPhone = normalizePhone(c.phone ?? "");

      const matchesSearch =
        term === "" ||
        c.name.toLowerCase().includes(term) ||
        (normalizedSearchPhone !== "" &&
          normalizedCustomerPhone.includes(normalizedSearchPhone));

      return matchesSearch && matchesFilter(c, filter);
    });
  }, [customers, search, filter]);

  // Reset to first page whenever search or filter changes
  useEffect(() => {
    setPage(1);
  }, [search, filter]);

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  // Loading and error states come from the query
  if (isPending || !minWaitDone) {
    return <CustomersSkeleton />;
  }

  if (isError && !data) {
    return (
      <div className="p-6">
        <p>Unable to load customers.</p>
        <button type="button" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    );
  }

  // List view
  const isEmpty = customers.length === 0;

  return (
    <div className="flex flex-col lg:gap-6.5">
      {/* Customer deletion success modal. */}
      <AlertDialog
        open={showDeleteSuccess}
        onOpenChange={(open) => !open && closeDeleteSuccess()}
      >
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
              // Close success modal and return to customers list.
              onClick={closeDeleteSuccess}
              className="px-4 py-3 rounded-[60px] bg-primary-base text-h5-semibold text-text-inverse hover:bg-primary-hover sm:w-auto"
            >
              Done
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex flex-col gap-3.75 lg:gap-4.5">
        {/* go to /customers/new */}
        <CustomersHeader onAdd={() => navigate("/customers/new")} />
      </div>

      {isEmpty ? (
        <div className="mt-[19.73px] lg:mt-0">
          {/* go to /customers/new */}
          <CustomersEmpty onAdd={() => navigate("/customers/new")} />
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
            {/* Pass only the current page of customers */}
            <CustomersTable
              customers={paginated}
              // Go to /customers/:customerId
              onSelect={(c) => navigate(`/customers/${c.id}`)}
              // Resets both search and filter when clearing the empty state.
              onClearFilters={() => {
                setSearch("");
                setFilter("all");
              }}
            />
          </div>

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
                      currentPage <= 1
                        ? "pointer-events-none opacity-50"
                        : undefined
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