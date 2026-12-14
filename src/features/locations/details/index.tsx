import { useState } from 'react';
import {
  ChevronRight,
  DotIcon,
  Package,
  Plus,
  Store,
  Truck,
  Warehouse,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { parseApiError } from '@/api/api';
import {
  useLocationDetail,
  type LocationItem,
  type StockStatus,
} from '@/api/locations/locationsApi';
import { Button } from '@/components/ui/button';
import lessThan from '@/assets/locations/LessThan.svg';
import moveTruckLogo from '@/assets/locations/moveTruck logo.svg';
import {
  useIncomingTransfers,
  type IncomingTransfer,
} from '@/api/transfers/transfersApi';

// Products shown per page in "Stock here" (the server allows up to 100)
const PAGE_SIZE = 20;

// The server's stock status, as a word and a colour
const STOCK_STATUS: Record<StockStatus, { label: string; pill: string }> = {
  out_of_stock: {
    label: 'Out of stock',
    pill: 'bg-error-subtle text-error-base',
  },
  low_stock: { label: 'Low', pill: 'bg-warning-subtle text-warning-base' },
  getting_low: {
    label: 'Getting low',
    pill: 'bg-secondary-light text-secondary-active',
  },
  in_stock: { label: 'Healthy', pill: 'bg-primary-subtle text-primary-base' },
};

// "1 bundle", "30 bundles", "2 boxes"
const withUnit = (quantity: number, unit: string) => {
  if (quantity === 1 || !unit) return `${quantity} ${unit}`.trim();
  const plural = /(s|x|ch|sh)$/.test(unit) ? `${unit}es` : `${unit}s`;
  return `${quantity} ${plural}`;
};

// "TRF-0004", or a short code from the id for older transfers that have none
const transferCode = (transfer: IncomingTransfer) =>
  transfer.reference ?? `TRF-${transfer.id.slice(-4).toUpperCase()}`;

// The product photo, or a plain box with an icon when there is none
const ProductImage = ({
  item,
  className,
}: {
  item: LocationItem;
  className: string;
}) =>
  item.imageUrl ? (
    <img
      src={item.imageUrl}
      alt={item.name}
      className={`${className} rounded-lg object-cover`}
    />
  ) : (
    <div
      aria-hidden="true"
      className={`${className} flex items-center justify-center rounded-lg bg-background-card text-icon-grey`}
    >
      <Package size={20} />
    </div>
  );

const StatusPill = ({ status }: { status: StockStatus }) => (
  <span
    className={`inline-flex items-center rounded-full py-1 pl-1 pr-3 text-xs font-medium ${STOCK_STATUS[status].pill}`}
  >
    <DotIcon size={20} strokeWidth={5} />
    {STOCK_STATUS[status].label}
  </span>
);

const LocationDetails = () => {
  const navigate = useNavigate();
  const { locationId } = useParams();
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useLocationDetail(locationId, { page, limit: PAGE_SIZE });
  const { data: incoming = [] } = useIncomingTransfers(locationId);

  const goToMoveStock = () => navigate('/transfers/new');
  const goToAddStock = () => navigate('/products/stock');
  const goBack = () => navigate('/locations');

  const backButton = (
    <Button
      variant="outline"
      size="icon"
      className="h-9 w-9 rounded-full"
      aria-label="Back to locations"
      onClick={goBack}
    >
      <img src={lessThan} alt="" />
    </Button>
  );

  if (isPending) {
    return (
      <div className="w-full space-y-5" aria-busy="true">
        {backButton}
        <div className="h-40 animate-pulse rounded-2xl bg-background-card" />
        <div className="h-64 animate-pulse rounded-2xl bg-background-card" />
      </div>
    );
  }

  if (isError) {
    const { status, message } = parseApiError(error);
    return (
      <div className="w-full space-y-5">
        {backButton}
        <section className="flex flex-col items-center gap-3 rounded-2xl border border-border-default px-4 py-10 text-center">
          <p className="text-sm text-text-primary">
            {status === 404
              ? "This location doesn't exist, or belongs to another business."
              : 'Could not load this location.'}
          </p>
          {status !== 404 && (
            <>
              <p className="text-xs text-text-secondary">{message}</p>
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => refetch()}
              >
                Try again
              </Button>
            </>
          )}
        </section>
      </div>
    );
  }

  const { location, items, pagination } = data;
  const isWarehouse = location.type === 'warehouse';
  const TypeIcon = isWarehouse ? Warehouse : Store;
  const typeLabel = location.isDefault
    ? 'Main Shop'
    : isWarehouse
      ? 'Warehouse'
      : 'Shop';

  // Stock already sent here and waiting to be confirmed
  const incomingUnits = incoming.reduce((sum, t) => sum + t.totalUnits, 0);
  const onlyTransfer = incoming.length === 1 ? incoming[0] : null;
  const reviewIncoming = () =>
    navigate(onlyTransfer ? `/transfers/${onlyTransfer.id}` : '/transfers');

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {backButton}

          {/* Title lives inside the summary card on mobile */}
          <div className="hidden sm:block">
            <p className="text-xs text-text-secondary">Location</p>
            <h1 className="text-lg font-bold leading-6 text-text-primary">
              {location.name}
            </h1>
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <Button
            variant="outline"
            className="rounded-full border-secondary-base text-secondary-base hover:bg-[#FAF4ED] hover:text-secondary-base"
            onClick={goToMoveStock}
          >
            <img src={moveTruckLogo} alt="" />
            Move stock
          </Button>

          <Button className="rounded-full" onClick={goToAddStock}>
            <Plus size={14} />
            Add stock
          </Button>
        </div>
      </div>

      {/* Location Summary */}
      <section className="relative overflow-hidden rounded-2xl bg-[#14472B] p-5 text-white sm:p-6">
        {/* Decorative circles */}
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-12 h-48 w-48 rounded-full border border-white/10" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center sm:gap-6">
          {/* Location Information */}
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-subtle px-3 py-1 text-xs font-semibold text-primary-base">
              <TypeIcon size={12} />
              {typeLabel}
            </span>

            <h2 className="mt-3 text-xl font-bold">{location.name}</h2>

            <p className="mt-1 text-sm text-white/75">{location.address}</p>
          </div>

          {/* Location Statistics: figure first, label underneath.
              The server gives counts only, no money value yet. */}
          <div className="flex items-start justify-between border-t border-white/15 pt-4 sm:justify-end sm:gap-12 sm:border-0 sm:pt-0">
            <div>
              <p className="text-2xl font-bold leading-none sm:text-3xl">
                {location.stock.productCount}
              </p>
              <p className="mt-1.5 text-xs text-white/70">products</p>
            </div>

            <div>
              <p className="text-2xl font-bold leading-none sm:text-3xl">
                {location.stock.totalUnits}
              </p>
              <p className="mt-1.5 text-xs text-white/70">units</p>
            </div>

            <div>
              <p className="text-2xl font-bold leading-none sm:text-3xl">
                {location.stock.lowStockCount}
              </p>
              <p className="mt-1.5 text-xs text-white/70">running low</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Stock Actions */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        <Button
          variant="outline"
          className="h-11 w-full rounded-full"
          onClick={goToMoveStock}
        >
          <Plus size={15} />
          Move stock
        </Button>

        <Button className="h-11 w-full rounded-full" onClick={goToAddStock}>
          <Plus size={15} />
          Add stock
        </Button>
      </div>

      {/* Incoming Stock Notice: only when transfers are on their way here */}
      {incoming.length > 0 && (
        <button
          type="button"
          onClick={reviewIncoming}
          className="flex w-full items-center justify-between gap-3 rounded-xl bg-secondary-light p-4 text-left"
        >
          <div className="flex items-center gap-3">
            <Truck size={18} className="shrink-0 text-secondary-base" />

            <p className="text-sm text-text-primary">
              <span className="font-semibold">{incomingUnits} units</span>{' '}
              {onlyTransfer
                ? `on the way from ${onlyTransfer.fromName} (${transferCode(onlyTransfer)}). Confirm when they arrive.`
                : `on the way in ${incoming.length} transfers. Confirm each one when it arrives.`}
            </p>
          </div>

          {/* Desktop: Review label. Mobile: chevron */}
          <span className="hidden shrink-0 rounded-full border border-border-default bg-white px-3 py-1.5 text-sm font-medium text-text-primary sm:inline-flex">
            Review
          </span>
          <ChevronRight
            size={18}
            aria-hidden="true"
            className="shrink-0 text-text-secondary sm:hidden"
          />
        </button>
      )}

      {/* Stock List */}
      <section className="sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border-default sm:bg-white">
        <div className="flex items-center justify-between pb-3 sm:border-b sm:border-border-subtle sm:px-5 sm:py-4">
          <h2 className="font-bold text-text-primary">Stock here</h2>
          <p className="hidden text-xs text-text-secondary sm:block">
            {pagination.totalItems}{' '}
            {pagination.totalItems === 1 ? 'product' : 'products'}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
            <p className="text-sm text-text-secondary">No stock here yet.</p>
            <Button className="rounded-full" onClick={goToAddStock}>
              <Plus size={14} />
              Add stock
            </Button>
          </div>
        ) : (
          <div className={isPlaceholderData ? 'opacity-60' : undefined}>
            {/* Desktop Table */}
            <div className="hidden sm:block">
              <table className="w-full text-left">
                <thead className="text-xs text-text-secondary">
                  <tr>
                    <th className="px-5 py-3 font-medium">Product</th>
                    <th className="py-3 pl-5 pr-8 text-right font-medium">
                      Quantity
                    </th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item.productId}
                      className="border-t border-border-subtle"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <ProductImage item={item} className="h-12 w-12" />
                          <span className="text-sm font-medium text-text-primary">
                            {item.name}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 pl-5 pr-8 text-right text-sm text-text-primary">
                        {withUnit(item.quantity, item.unit)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusPill status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Product Cards */}
            <div className="space-y-3 sm:hidden">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 rounded-xl border border-border-default bg-white p-3"
                >
                  <ProductImage item={item} className="h-14 w-14 shrink-0" />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-text-primary">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-xs text-text-secondary">
                      Quantity:{' '}
                      <span className="font-medium text-text-primary">
                        {withUnit(item.quantity, item.unit)}
                      </span>
                    </p>
                  </div>

                  <StatusPill status={item.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pages, only when there is more than one */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 pt-4 sm:border-t sm:border-border-subtle sm:px-5 sm:py-3">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </Button>
            <p className="text-xs text-text-secondary">
              Page {pagination.currentPage} of {pagination.totalPages}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={page >= pagination.totalPages || isPlaceholderData}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>
    </div>
  );
};

export default LocationDetails;
