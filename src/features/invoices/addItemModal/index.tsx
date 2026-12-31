import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';

import { useLocationProducts } from '@/api/transfers/transfersApi';
import { formatNaira } from '@/lib/money';
import type { InvoiceLine } from '../invoiceformstate';
import { useNavigate } from 'react-router';

// a guide price: "₦6,500" or "—" when this price list has none
const showPrice = (kobo: number | null) =>
  kobo === null ? '—' : formatNaira(kobo);

// Shows the products at one location with their stock, and hands back
// the product's id and name (the server works out the price on Review).
export interface AddItemModalProps {
  locationId: string;
  locationName: string;
  priceListName: string;
  lines: InvoiceLine[];
  priceOf: (productId: string, qty: number) => number | null;
  onAdd: (line: InvoiceLine) => void;
  onClose: () => void;
}

export default function AddItemModal({
  locationId,
  locationName,
  priceListName,
  lines,
  priceOf,
  onAdd,
  onClose,
}: AddItemModalProps) {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  // the products at this location, with how many are there
  const stock = useLocationProducts(locationId);

  const filteredProducts = useMemo(() => {
    const products = stock.data ?? [];
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      product.name.toLowerCase().includes(term),
    );
  }, [stock.data, search]);

  const isAdded = (productId: string) =>
    lines.some((line) => line.productId === productId);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-text-primary/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-item-title"
        className="flex max-h-[92dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[24px] border border-border-subtle bg-background-main shadow-2xl sm:max-h-[85vh] sm:rounded-[22px]"
      >
        <div className="flex shrink-0 items-center justify-between px-5 pb-4 pt-5 sm:px-6">
          <div>
            <h2
              id="add-item-title"
              className="text-xl font-bold text-text-primary sm:text-2xl"
            >
              Add item
            </h2>

            <p className="mt-1.5 text-sm text-text-secondary">
              Stock at {locationName} · {priceListName} prices
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close add item dialog"
            className="flex size-10 items-center justify-center rounded-full border border-primary-light bg-background-main text-primary-base transition hover:bg-primary-subtle"
          >
            <X size={19} />
          </button>
        </div>

        <div className="shrink-0 px-5 pb-4 sm:px-6">
          <div className="flex h-12 items-center gap-3 rounded-full border border-border-default bg-background-main px-4">
            <Search size={18} className="shrink-0 text-primary-base" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product"
              aria-label="Search products"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="text-primary-base"
              >
                <X size={17} />
              </button>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-3 sm:px-6">
          {stock.isPending ? (
            <p className="py-12 text-center text-sm text-text-secondary">
              Loading products...
            </p>
          ) : stock.isError ? (
            <div className="py-12 text-center">
              <p className="text-sm text-text-secondary">
                Unable to load products.
              </p>
              <button
                type="button"
                onClick={() => void stock.refetch()}
                className="mt-3 text-sm font-semibold text-primary-base"
              >
                Try again
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingBag
                size={30}
                className="mx-auto mb-3 text-primary-base"
              />

              <p className="text-base font-semibold text-text-primary">
                No products found
              </p>

              <p className="mt-2 text-sm leading-6 text-text-secondary">
                {search
                  ? 'Try a different search.'
                  : `${locationName} has no stock yet.`}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {filteredProducts.map((product) => {
                const added = isAdded(product.id);
                const outOfStock = product.available <= 0;

                return (
                  <div
                    key={product.id}
                    className="flex min-h-[76px] items-center gap-3 py-3"
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt=""
                        className="size-12 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary-base">
                        <ShoppingBag size={20} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-text-primary sm:text-base">
                        {product.name}
                      </p>

                      <p className="mt-1.5 text-xs leading-5 text-text-secondary">
                        {outOfStock
                          ? `None at ${locationName}`
                          : `${product.available} at ${locationName}`}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <p className="text-sm font-bold text-text-primary sm:text-base">
                        {showPrice(priceOf(product.id, 1))}
                      </p>

                      {outOfStock ? (
                        <span className="text-xs font-medium text-text-secondary">
                          Out of stock
                        </span>
                      ) : added ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success-base">
                          <Check size={13} strokeWidth={3} />
                          Added
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onAdd({
                              productId: product.id,
                              name: product.name,
                              qty: 1,
                            })
                          }
                          aria-label={`Add ${product.name}`}
                          className="flex size-9 items-center justify-center rounded-full bg-primary-active text-text-inverse transition hover:bg-primary-base"
                        >
                          <Plus size={19} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-border-subtle bg-background-main px-5 pb-5 pt-4 sm:px-6">
          {/* A new tab, so this invoice is not lost */}
          <button
            onClick={() => navigate('/products/new')}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-dashed border-primary-base text-sm font-semibold text-primary-base transition hover:bg-primary-subtle"
          >
            <Plus size={18} />
            Create a new product
            <ExternalLink size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}
