import { SearchX } from "lucide-react";
import { formatNaira } from "@/lib/invoices";
import { cn } from "@/lib/utils";
import type { CustomerRecord, PriceProfile } from "../types/customer";

// TO BE REVISITED:
// - Tables on both screens screen

// Baltimore: Avatar colours are now determined by the customer's price profile.
function CustomerAvatar({
  name,
  profile,
}: {
  name: string;
  profile: PriceProfile;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Baltimore: Map each price profile to its approved avatar colours.
  const PROFILE_AVATAR_COLORS: Record<PriceProfile, string> = {
    "Semi-wholesale": "bg-[#E7F3EC] text-[#1C5E3A]",
    "Bulk importer": "bg-[#F8ECDF] text-[#4E331C]",
    Retail: "bg-[#F4F6F5] text-[#4A5650]",
  };

  return (
    <div
      className={cn(
        "grid size-10 flex-none place-items-center rounded-xl text-xs font-bold",
        PROFILE_AVATAR_COLORS[profile],
      )}
    >
      {initials || "CU"}
    </div>
  );
}

type CustomersTableProps = {
  customers: CustomerRecord[];
  onSelect: (customer: CustomerRecord) => void;
  // Baltimore: Allow the parent to clear the active search and filters.
  onClearFilters?: () => void;
};

// Customer | Phone | Price profile | Last bought | Owes
const COLUMNS =
  "md:grid md:grid-cols-[minmax(0,2.1fr)_minmax(0,1.5fr)_minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1fr)] ";

// Baltimore: Profile text colours for the mobile customer rows.
const PROFILE_TEXT: Record<PriceProfile, string> = {
  "Semi-wholesale": "text-[#1C5E3A]",
  "Bulk importer": "text-[#8A5A33]",
  Retail: "text-[#727E79]",
};

// the green "Clear" pill (nothing owed)
function ClearPill() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success-light px-2.5 py-1 text-b3-medium text-success-base lg:px-3 lg:text-b2-medium">
      <span className="size-1.5 rounded-full bg-success-base" />
      Clear
    </span>
  );
}

// Baltimore: Show when the customer last bought something or is Paid today.
function paidLabel(customer: CustomerRecord) {
  if (!customer.lastBought) return "Paid today";

  const date = new Date(customer.lastBought);

  if (Number.isNaN(date.getTime())) return "Paid today";

  const now = new Date();
  const diff = Math.floor(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) /
      (1000 * 60 * 60 * 24),
  );

  if (diff === 0) return "Paid today";
  if (diff === 1) return "Paid yesterday";
  if (diff < 7) return `Paid ${diff} days ago`;
  if (diff < 30) return `Paid ${Math.floor(diff / 7)} weeks ago`;
  if (diff < 365) return `Paid ${Math.floor(diff / 30)} months ago`;

  return `Paid ${Math.floor(diff / 365)} years ago`;
}

// Baltimore: Empty state matching Code A, while keeping Code B's callback optional.
function NoResults({ onClear }: { onClear?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[28px] border border-background-muted px-6 py-12 text-center md:py-16">
      <span className="flex size-14 items-center justify-center rounded-full bg-background-card text-icon-grey">
        <SearchX className="size-6" />
      </span>

      <h2 className="text-h5-semibold text-text-primary">No customers found</h2>

      <p className="max-w-[320px] text-b2-regular text-text-secondary">
        Check the spelling, or try a different name or phone number.
      </p>

      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="mt-1 h-10 rounded-lg border border-border-default px-5 text-b2-medium text-text-primary transition-colors hover:bg-background-card"
        >
          Clear search and filters
        </button>
      )}
    </div>
  );
}

export default function CustomersTable({
  customers,
  onSelect,
  onClearFilters,
}: CustomersTableProps) {
  if (customers.length === 0) {
    return <NoResults onClear={onClearFilters} />;
  }

  return (
    <>
      {/* Baltimore: Tablet and desktop table view, following Code A's layout. */}
      <div
        role="table"
        aria-label="Customers"
        className="hidden overflow-hidden rounded-[28px] border border-background-muted pt-1.5 md:block"
      >
        <div role="row" className={COLUMNS}>
          {["Customer", "Phone", "Price profile", "Last bought", "Owes"].map(
            (title) => (
              <div
                key={title}
                role="columnheader"
                className="border-b border-border-subtle px-3 py-3 text-b2-medium text-text-secondary first:pl-5 lg:px-6 lg:first:pl-6"
              >
                {title}
              </div>
            ),
          )}
        </div>

        {customers.map((customer) => {
          const owes = customer.balance > 0;

          return (
            <button
              role="row"
              key={customer.id}
              type="button"
              onClick={() => onSelect(customer)}
              className={`${COLUMNS} w-full items-center text-left transition-colors last:border-b-0 hover:bg-background-card/70 focus-visible:bg-background-card focus-visible:outline-none`}
            >
              {/* customer */}
              <div
                role="cell"
                className="flex min-w-0 items-center gap-3 px-3 py-3 pl-5 lg:px-6"
              >
                <CustomerAvatar
                  name={customer.name}
                  profile={customer.priceProfile}
                />
                <span className="truncate text-b1-medium font-semibold text-text-primary">
                  {customer.name}
                </span>
              </div>

              {/* phone */}
              <div
                role="cell"
                className="truncate px-3 py-3 text-b2-medium text-text-primary lg:px-6 lg:text-b1-medium"
              >
                {customer.phone || "—"}
              </div>

              {/* price profile */}
              <div
                role="cell"
                className="truncate px-3 py-3 text-b2-medium text-text-primary lg:px-6 lg:text-b1-medium"
              >
                {customer.priceProfile}
              </div>

              {/* last bought */}
              <div
                role="cell"
                className="truncate px-3 py-3 text-b2-medium text-text-primary lg:px-6 lg:text-b1-medium"
              >
                {customer.lastBought || "—"}
              </div>

              {/* owes */}
              <div role="cell" className="flex justify-start px-3 py-3 lg:px-6">
                {owes ? (
                  <span className="text-b2-medium font-semibold text-[#CC5500] lg:text-b1-medium">
                    {formatNaira(customer.balance)}
                  </span>
                ) : (
                  <ClearPill />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Baltimore: Mobile view now uses Code A's compact, bordered row design. */}
      <div className="flex flex-col rounded-3xl gap-[26.39px] p-[8.8px] border-[0.44px] border-border-subtle sm:hidden">
        {customers.map((customer) => {
          const owes = customer.balance > 0;

          return (
            <button
              key={customer.id}
              type="button"
              onClick={() => onSelect(customer)}
              className="flex w-full items-center gap-3 border-b-[0.88px] border-border-subtle px-3 py-[4.4px] text-left active:bg-background-card"
            >
              <CustomerAvatar
                name={customer.name}
                profile={customer.priceProfile}
              />
              {/* name, phone and price profile */}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-b1-medium font-semibold text-text-primary">
                  {customer.name}
                </span>

                <span className="truncate text-b3-medium text-text-primary">
                  {customer.phone || "No phone"} ·{" "}
                  <span
                    className={cn(
                      "font-medium",
                      PROFILE_TEXT[customer.priceProfile],
                    )}
                  >
                    {customer.priceProfile}
                  </span>
                </span>
              </div>

              {/* what they owe, or Clear */}
              <div className="flex shrink-0 flex-col items-end gap-0.5">
                {owes ? (
                  <>
                    <span className="text-b1-medium font-semibold text-[#CC5500]">
                      {formatNaira(customer.balance)}
                    </span>

                    <span className="text-b3-regular text-[#CC5500]">Owes</span>
                  </>
                ) : (
                  <>
                    <ClearPill />

                    <span className="text-[12.31px] font-semibold tracking-[-2%] text-primary-light">
                      {paidLabel(customer)}
                    </span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}
