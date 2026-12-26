import { Plus, Store, Warehouse } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import moveTruckLogo from '@/assets/locations/moveTruck logo.svg';
import emptyStateLogo from '@/assets/locations/EmptyStateLogo.svg';
import { useLocations, type ApiLocation } from '@/api/locations/locationsApi';
import { parseApiError } from '@/api/api';
import ProductsTabs from '../products/components/products-tabs';

type StockLocation = ApiLocation;

// Reusable statistic
const Stat = ({
  value,
  label,
  muted,
}: {
  value: string | number;
  label: string;
  muted: string;
}) => (
  <div>
    <p className="text-sm font-bold leading-5">{value}</p>
    <p className={`text-[11px] leading-4 ${muted}`}>{label}</p>
  </div>
);

// Location card
const LocationCard = ({
  location,
  onClick,
}: {
  location: StockLocation;
  onClick: () => void;
}) => {
  const isMain = location.isDefault;
  const isWarehouse = location.type === 'warehouse';

  const Icon = isWarehouse ? Warehouse : Store;

  const cardStyle = isMain
    ? 'bg-[#14472B] text-white'
    : isWarehouse
      ? 'bg-[#F8EEE2] text-text-primary'
      : 'border border-black/10 bg-white text-text-primary';

  const badgeStyle = isMain
    ? 'bg-white/15 text-white'
    : isWarehouse
      ? 'bg-white text-[#8A5A2B]'
      : 'bg-primary-subtle text-primary-base';

  const mutedStyle = isMain ? 'text-white/70' : 'text-text-secondary';

  const dividerStyle = isMain ? 'border-white/15' : 'border-black/10';

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className={`relative cursor-pointer overflow-hidden rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base ${cardStyle}`}
    >
      {isMain && (
        <div className="pointer-events-none absolute -right-10 -top-10">
          <div className="flex h-40 w-40 items-center justify-center rounded-full border border-white/10">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/10">
              <div className="h-16 w-16 rounded-full border border-white/10" />
            </div>
          </div>
        </div>
      )}

      <div className="relative">
        <div className="flex items-start justify-between">
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${badgeStyle}`}
          >
            <Icon size={18} />
          </span>

          {isMain && (
            <span className="rounded-full bg-primary-subtle px-2 py-0.5 text-[11px] font-semibold text-primary-base">
              Main
            </span>
          )}
        </div>

        <div className="mt-4">
          <h2 className="text-base font-bold">{location.name}</h2>

          <p className={`text-xs ${mutedStyle}`}>
            {isWarehouse ? 'Warehouse' : 'Shop'} · {location.address}
          </p>
        </div>

        <div
          className={`mt-4 grid grid-cols-3 gap-2 border-t pt-3 ${dividerStyle}`}
        >
          {/* the server gives counts only, no money value yet */}
          <Stat
            value={location.stock.productCount}
            label="products"
            muted={mutedStyle}
          />
          <Stat
            value={location.stock.totalUnits}
            label="units"
            muted={mutedStyle}
          />
          <Stat
            value={location.stock.lowStockCount}
            label="running low"
            muted={mutedStyle}
          />
        </div>
      </div>
    </article>
  );
};

// Add location button
const AddLocationCard = ({ onClick }: { onClick: () => void }) => (
  <>
    <button
      type="button"
      onClick={onClick}
      className="hidden min-h-[170px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-black/20 bg-transparent p-4 text-center transition-colors hover:bg-black/[0.02] sm:flex"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#14472B] text-white">
        <Plus size={18} />
      </span>

      <span className="text-sm font-semibold text-text-primary">
        Add a stall or warehouse
      </span>

      <span className="text-xs text-text-secondary">
        Track stock separately at each place
      </span>
    </button>

    <button
      type="button"
      onClick={onClick}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-dashed border-black/25 text-sm font-medium text-text-primary sm:hidden"
    >
      <Plus size={16} />
      Add a stall or warehouse
    </button>
  </>
);

// Empty state: bordered card on desktop, borderless on mobile
const EmptyLocations = ({ onClick }: { onClick: () => void }) => (
  <section className="flex flex-col items-center justify-center px-4 py-10 text-center h-87 sm:rounded-3xl sm:border sm:border-border-default sm:py-24">
    <img
      src={emptyStateLogo}
      alt=""
      className="mb-5 h-32 w-auto max-w-full object-contain sm:h-36"
    />

    <h2 className="hidden lg:block text-lg font-bold text-text-primary">
      No locations yet
    </h2>

    <h2 className="block lg:hidden text-lg font-bold text-text-primary">
      Only your main shop so far
    </h2>

    <p className="mt-2 max-w-[340px] text-sm leading-6 text-text-secondary sm:max-w-[420px]">
      Add your warehouse or another stall to track stock in each place and move
      goods between them.
    </p>

    <Button onClick={onClick} className="my-5 h-10 rounded-full px-5 text-sm">
      <Plus size={16} />
      Add location
    </Button>
  </section>
);

// Grey placeholder cards while the locations load
const LoadingLocations = () => (
  <section
    aria-label="Loading locations"
    aria-busy="true"
    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
  >
    {[1, 2, 3].map((item) => (
      <div
        key={item}
        className="h-[170px] animate-pulse rounded-2xl bg-background-card"
      />
    ))}
  </section>
);

// Shown when the locations could not be loaded
const LocationsError = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) => (
  <section className="flex flex-col items-center gap-3 rounded-2xl border border-border-default px-4 py-10 text-center">
    <p className="text-sm text-text-primary">Could not load your locations.</p>
    <p className="text-xs text-text-secondary">{message}</p>
    <Button variant="outline" className="rounded-full" onClick={onRetry}>
      Try again
    </Button>
  </section>
);

// Stock navigation tabs
// const TABS = ['Products', 'Locations', 'Transfers'];

// Locations page
const Locations = () => {
  const navigate = useNavigate();
  // const activeTab = 'Locations';
  const {
    data: locations = [],
    isPending,
    isError,
    error,
    refetch,
  } = useLocations({ isActive: true });

  const handleAddLocation = () => {
    navigate('/locations/new');
  };

  return (
    <div className="w-full space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-b3-regular text-text-secondary">Stock</p>
          <h1 className="text-h4-bold text-text-primary">Locations</h1>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <Button
            variant="outline"
            className="rounded-full border-secondary-base bg-white text-secondary-base hover:bg-[#FAF4ED] hover:text-secondary-base"
          >
            <img src={moveTruckLogo} alt="" className="h-4 w-4" />
            Move stock
          </Button>

          <Button className="rounded-full" onClick={handleAddLocation}>
            <Plus size={16} />
            Add location
          </Button>
        </div>

        <Button
          size="icon"
          className="rounded-full sm:hidden"
          aria-label="Add location"
          onClick={handleAddLocation}
        >
          <Plus size={18} />
        </Button>
      </div>

      {/* Stock navigation */}
      <ProductsTabs active="Locations" />
      {/* <div
        role="tablist"
        aria-label="Stock sections"
        className="flex w-full items-center rounded-full bg-primary-subtle p-1 sm:inline-flex sm:w-auto lg:hidden"
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={tab === activeTab}
            className={`flex-1 rounded-full py-2 text-xs sm:flex-none sm:px-6 ${
              tab === activeTab
                ? 'bg-primary-base font-semibold text-white'
                : 'text-text-secondary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div> */}

      {/* Locations content */}
      {isPending ? (
        <LoadingLocations />
      ) : isError ? (
        <LocationsError
          message={parseApiError(error).message}
          onRetry={() => refetch()}
        />
      ) : locations.length === 0 ? (
        <EmptyLocations onClick={handleAddLocation} />
      ) : (
        <section
          aria-label="Stock locations"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {locations.map((location) => (
            <LocationCard
              key={location._id}
              location={location}
              onClick={() => navigate(`/locations/${location._id}`)}
            />
          ))}

          <AddLocationCard onClick={handleAddLocation} />
        </section>
      )}
    </div>
  );
};

export default Locations;
