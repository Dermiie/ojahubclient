import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Minus,
  Plus,
  Receipt,
  ShoppingBag,
  Trash2,
  Warehouse,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';

import boxIcon from '@/features/products/assets/icons/box.svg';
import AddItemModal from '../addItemModal';
import ChooseCustomerDialog from '../choosecustomer';
import {
  estimateUnitPrice,
  toInvoiceInput,
  type InvoiceCustomer,
  type InvoiceLine,
  type ReviewState,
} from '../invoiceformstate';
import {
  useSaveDraft,
  useUpdateDraft,
  type ApiInvoice,
} from '@/api/invoices/invoicesApi';
import { useLocations } from '@/api/locations/locationsApi';
import { usePriceProfiles } from '@/api/products/priceProfilesApi';
import { useProducts } from '@/api/products/productsApi';
import { Button } from '@/components/ui/button';
import type { Product } from '@/features/products/types';
import { formatNaira, koboToNaira } from '@/lib/money';
import { toast, toastApiError } from '@/lib/toast';

// a guide price: "₦6,500" or "—" when this price list has none
const showPrice = (kobo: number | null) =>
  kobo === null ? '—' : formatNaira(kobo);

/* --------------------------------------------------
   NEW INVOICE PAGE
-------------------------------------------------- */

export default function NewInvoicePage() {
  const navigate = useNavigate();
  const location = useLocation();

  // const isDevRoute = location.pathname.startsWith('/__dev');

  // Router state can bring an invoice to start from:
  // - `draft`: Edit on a draft's details page
  // - `back`: Edit on the Review screen (what the trader had chosen)
  const routerState = location.state as {
    draft?: ApiInvoice;
    back?: ReviewState;
  } | null;
  const editing = routerState?.draft;
  const back = routerState?.back;
  const draftId = editing?._id ?? back?.draftId;

  const [customer, setCustomer] = useState<InvoiceCustomer | null>(() => {
    if (editing) {
      return {
        _id: editing.customerId,
        name: editing.customerName,
        phone: editing.customerPhone,
        priceProfileId: editing.priceProfileId,
      };
    }
    if (back) {
      return {
        _id: back.input.customerId,
        name: back.input.customerName,
        phone: back.input.customerPhone,
        priceProfileId: back.input.priceProfileId,
      };
    }
    return null;
  });
  const [locationId, setLocationId] = useState(
    editing?.locationId ?? back?.input.locationId,
  );
  const [lines, setLines] = useState<InvoiceLine[]>(() => {
    if (editing) {
      return editing.items.map((item) => ({
        productId: item.productId,
        name: item.productName,
        qty: item.quantity,
      }));
    }
    if (back) {
      return back.input.items.map((item) => ({
        productId: item.productId,
        name: back.lineNames[item.productId] ?? 'Product',
        qty: item.quantity,
      }));
    }
    return [];
  });

  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [customerExpanded, setCustomerExpanded] = useState(false);
  const [warehouseExpanded, setWarehouseExpanded] = useState(false);
  const [error, setError] = useState('');

  const { data: locations = [] } = useLocations({ isActive: true });
  const { data: profiles = [] } = usePriceProfiles();
  // the products' price lists, for the guide prices on this screen
  const { data: productData } = useProducts({ limit: 100 });

  const saveDraftMutation = useSaveDraft();
  const updateDraftMutation = useUpdateDraft();
  const saving = saveDraftMutation.isPending || updateDraftMutation.isPending;

  // the default location until the trader picks another
  const chosenLocation =
    locations.find((item) => item._id === locationId) ??
    locations.find((item) => item.isDefault) ??
    locations[0];

  // the customer's own price list, else the business default
  const priceProfileId =
    customer?.priceProfileId ??
    profiles.find((profile) => profile.isDefault)?._id;
  const priceListName =
    profiles.find((profile) => profile._id === priceProfileId)?.name ??
    'Default';

  const productsById = useMemo(
    () =>
      new Map<string, Product>(
        (productData?.products ?? []).map((product) => [product.id, product]),
      ),
    [productData],
  );

  const priceOf = (productId: string, qty: number) => {
    const priceKobo = estimateUnitPrice(
      productsById.get(productId),
      priceProfileId,
      qty,
    );

    return priceKobo !== null ? priceKobo / 100 : null;
  };

  const total = lines.reduce((total, line) => {
    const product = productsById.get(line.productId);
    const unitPrice = product?.retailPrice || 0;

    return total + unitPrice * line.qty;
  }, 0);

  const totalQuantity = lines.reduce((sum, line) => sum + line.qty, 0);

  const today = new Date().toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Generate initials from the first two words of the customer name.
  const customerInitials = (customer?.name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

  const addProductToInvoice = (newLine: InvoiceLine) => {
    setLines((current) => {
      const existing = current.find(
        (line) => line.productId === newLine.productId,
      );

      if (existing) {
        return current.map((line) =>
          line.productId === newLine.productId
            ? { ...line, qty: line.qty + newLine.qty }
            : line,
        );
      }

      return [...current, newLine];
    });

    setError('');
  };

  const increaseQuantity = (productId: string) => {
    setLines((current) =>
      current.map((line) =>
        line.productId === productId ? { ...line, qty: line.qty + 1 } : line,
      ),
    );
  };

  const decreaseQuantity = (productId: string) => {
    setLines((current) =>
      current
        .map((line) =>
          line.productId === productId ? { ...line, qty: line.qty - 1 } : line,
        )
        .filter((line) => line.qty > 0),
    );
  };

  const removeProduct = (productId: string) => {
    setLines((current) =>
      current.filter((line) => line.productId !== productId),
    );
  };

  // checks the screen, then builds what the server wants
  const buildInvoice = () => {
    if (!customer) {
      setError('Please choose a customer before continuing.');
      return null;
    }

    if (!chosenLocation) {
      setError('Please add a location before creating invoices.');
      return null;
    }

    if (!priceProfileId) {
      setError('This customer has no price list. Set one up in Products.');
      return null;
    }

    if (lines.length === 0) {
      setError('Please add at least one product to your invoice.');
      return null;
    }

    setError('');
    return toInvoiceInput(customer, chosenLocation._id, priceProfileId, lines);
  };

  // Save draft: no stock is taken and no payment link is made
  const saveDraft = () => {
    const input = buildInvoice();
    if (!input) return;

    const done = {
      onSuccess: (draft: ApiInvoice) => {
        toast.success('Draft saved');
        navigate(`/invoices/${draft._id}`, { replace: true });
      },
      onError: (err: unknown) => toastApiError(err),
    };

    if (draftId) {
      updateDraftMutation.mutate({ invoiceId: draftId, input }, done);
    } else {
      saveDraftMutation.mutate(input, done);
    }
  };

  // Review: the server works out prices and stock on the next screen
  const reviewInvoice = () => {
    const input = buildInvoice();
    if (!input) return;

    const state: ReviewState = {
      input,
      draftId,
      lineNames: Object.fromEntries(
        lines.map((line) => [line.productId, line.name]),
      ),
    };
    navigate('/invoices/new/review', {
      state,
    });
  };

  const goBack = () => {
    navigate('/invoices');
  };

  return (
    <div className="min-h-screen bg-background-main pb-24 lg:pb-8">
      <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8 lg:py-5">
        {/* Page heading */}
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={goBack}
              className="mb-2 text-sm font-medium text-primary-base transition hover:text-primary-hover"
            >
              ‹ Back to Invoices
            </button>

            <p className="text-xs font-medium text-text-secondary">Invoices</p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              {draftId ? 'Edit draft' : 'New Invoice'}
            </h1>
          </div>

          <div className="hidden items-center gap-2 rounded-full bg-primary-subtle px-4 py-2 text-sm font-semibold text-primary-base sm:flex">
            <Receipt size={16} />
            {draftId ? 'Draft' : 'New Invoice'}
          </div>
        </div>

        {/* Desktop form and live preview */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_280px] xl:gap-6">
          {/* Left column */}
          <div className="min-w-0 space-y-3">
            {/* Customer and location dropdown cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Customer card */}
              <section className="min-w-0 self-start overflow-hidden rounded-xl bg-primary-active p-2.5 text-text-inverse">
                <div className="relative min-w-0">
                  <div
                    className="
                      [&>button]:!min-h-[48px]
                      [&>button]:!w-full
                      [&>button]:!rounded-lg
                      [&>button]:!border-transparent
                      [&>button]:!bg-primary-active
                      [&>button]:!p-0
                      [&>button]:!pr-9
                      [&>button]:!text-left
                      [&>button>div:first-child]:!size-8
                      [&>button>div:first-child]:!shrink-0
                      [&>button>div:first-child]:!rounded-lg
                      [&>button>div:first-child]:!bg-secondary-base
                      [&>button>div:first-child]:!text-text-inverse
                      [&>button>div:nth-child(2)>p:first-child]:!hidden
                      [&>button>div:nth-child(2)>p:nth-child(2)]:!text-sm
                      [&>button>div:nth-child(2)>p:nth-child(2)]:!font-semibold
                      [&>button>div:nth-child(2)>p:nth-child(2)]:!text-text-inverse
                      [&>button>div:nth-child(2)>p:nth-child(3)]:!hidden
                      [&>button>span]:!text-text-inverse
                      [&>button>svg]:!hidden
                    "
                  >
                    <ChooseCustomerDialog
                      value={customer}
                      onChange={(next) => {
                        setCustomer(next);
                        setError('');
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setCustomerExpanded((current) => !current)}
                    aria-label={
                      customerExpanded
                        ? 'Hide customer details'
                        : 'Show customer details'
                    }
                    aria-expanded={customerExpanded}
                    className="absolute right-1 top-1/2 z-10 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-text-inverse transition hover:bg-text-inverse/10"
                  >
                    <ChevronDown
                      size={17}
                      className={`transition-transform ${
                        customerExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {customerExpanded && (
                  <div className="mt-2 space-y-1.5 border-t border-text-inverse/15 pt-3 text-xs text-text-secondary-inverse">
                    {customer ? (
                      <>
                        <p className="flex items-center gap-1.5 font-medium">
                          <CheckCircle2 size={13} />
                          {customer.name} selected
                        </p>
                        <p>Phone: {customer.phone}</p>
                        <p>Price list: {priceListName}</p>
                        {typeof customer.totalOwedKobo === 'number' && (
                          <p>
                            Already owes{' '}
                            {formatNaira(koboToNaira(customer.totalOwedKobo))}
                          </p>
                        )}
                      </>
                    ) : (
                      <p>Choose a customer to see their details.</p>
                    )}
                  </div>
                )}
              </section>

              {/* Location card */}
              <section className="min-w-0 self-start overflow-hidden rounded-xl border border-border-default bg-background-main p-2.5">
                <button
                  type="button"
                  onClick={() => setWarehouseExpanded((current) => !current)}
                  aria-expanded={warehouseExpanded}
                  className="flex min-h-[48px] w-full items-center gap-2 rounded-lg text-left"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-subtle text-primary-base">
                    <Warehouse size={16} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-text-secondary">
                      Take stock from
                    </span>

                    <span className="mt-0.5 block truncate text-sm font-semibold text-text-primary">
                      {chosenLocation?.name ?? 'No location yet'}
                    </span>
                  </span>

                  <ChevronDown
                    size={17}
                    className={`shrink-0 text-text-secondary transition-transform ${
                      warehouseExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {warehouseExpanded && (
                  <div
                    role="radiogroup"
                    aria-label="Take stock from"
                    className="mt-2 space-y-1 border-t border-border-subtle pt-2"
                  >
                    {locations.map((item) => {
                      const active = item._id === chosenLocation?._id;
                      return (
                        <button
                          key={item._id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => {
                            setLocationId(item._id);
                            setWarehouseExpanded(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-sm transition ${
                            active
                              ? 'bg-primary-subtle font-semibold text-primary-base'
                              : 'text-text-primary hover:bg-background-card'
                          }`}
                        >
                          <span className="truncate">{item.name}</span>
                          {active && <Check size={15} className="shrink-0" />}
                        </button>
                      );
                    })}

                    <p className="px-2 pt-1 text-xs leading-5 text-text-secondary">
                      Stock for this invoice is taken from here when it is sent.
                    </p>
                  </div>
                )}
              </section>
            </div>

            {/* Price list notice */}
            <div className="flex min-h-9 items-center gap-2 rounded-lg bg-success-light px-3 py-2 text-success-base">
              <CheckCircle2 size={15} className="shrink-0" />

              <p className="text-xs font-medium">
                {customer
                  ? `${priceListName} prices applied automatically`
                  : 'Choose a customer to apply their prices'}
              </p>
            </div>

            {/* Items section */}
            <section className="overflow-hidden rounded-xl border border-border-default bg-background-main">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <h2 className="text-base font-semibold text-text-primary">
                    Items
                  </h2>

                  <p className="mt-1 text-xs text-text-secondary">
                    Add products to this invoice.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddItemModal(true)}
                  disabled={!chosenLocation}
                  className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-primary-base px-3.5 text-xs font-semibold text-text-inverse transition hover:bg-primary-hover disabled:opacity-50"
                >
                  <Plus size={15} />
                  Add item
                </button>
              </div>

              {lines.length === 0 ? (
                <div className="border-t border-border-subtle px-5 py-10 text-center">
                  <div className="mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-primary-subtle text-primary-base">
                    <ShoppingBag size={22} />
                  </div>

                  <p className="text-base font-semibold text-text-primary">
                    No items added yet
                  </p>

                  <p className="mt-1 text-sm text-text-secondary">
                    Select products from your inventory to add them here.
                  </p>

                  <button
                    type="button"
                    onClick={() => setShowAddItemModal(true)}
                    disabled={!chosenLocation}
                    className="mt-4 text-sm font-semibold text-primary-base disabled:opacity-50"
                  >
                    Browse products
                  </button>
                </div>
              ) : (
                <>
                  {/* Desktop table headings */}
                  <div className="hidden grid-cols-[minmax(0,1.5fr)_110px_110px_110px_24px] items-center gap-3 border-y border-border-subtle px-4 py-2.5 text-xs font-medium text-text-secondary md:grid">
                    <span>Product</span>
                    <span className="text-center">Quantity</span>
                    <span className="text-right">Price</span>
                    <span className="text-right">Line total</span>
                    <span />
                  </div>

                  <div className="divide-y divide-border-subtle">
                    {lines.map((line) => {
                      const product = productsById.get(line.productId);
                      const image = productsById.get(line.productId)?.image;
                      const unitPrice = product?.retailPrice || 0;

                      console.log('unit', product);

                      return (
                        <div
                          key={line.productId}
                          className="grid grid-cols-1 gap-3 px-4 py-3 md:grid-cols-[minmax(0,1.5fr)_110px_110px_110px_24px] md:items-center md:gap-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {image ? (
                              <img
                                src={image || boxIcon}
                                alt=""
                                className="size-9 shrink-0 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="size-14 rounded-[16px] flex shrink-0 items-center justify-center bg-primary-subtle">
                                <img
                                  src={boxIcon}
                                  alt=""
                                  className="size-7 opacity-70"
                                />
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-text-primary">
                                {line.name}
                              </p>

                              <p className="mt-1 text-xs text-text-secondary">
                                {showPrice(product?.retailPrice || 0)} per unit
                              </p>
                            </div>
                          </div>

                          {/* Quantity */}
                          <div className="flex items-center justify-between md:justify-center">
                            <span className="text-xs text-text-secondary md:hidden">
                              Quantity
                            </span>

                            <div className="flex h-8 items-center gap-1 rounded-lg border border-border-default px-1">
                              <button
                                type="button"
                                onClick={() => decreaseQuantity(line.productId)}
                                aria-label={`Decrease ${line.name} quantity`}
                                className="grid size-6 place-items-center rounded-md text-text-secondary transition hover:bg-primary-subtle hover:text-primary-base"
                              >
                                <Minus size={13} />
                              </button>

                              <span className="min-w-5 text-center text-sm font-semibold text-text-primary">
                                {line.qty}
                              </span>

                              <button
                                type="button"
                                onClick={() => increaseQuantity(line.productId)}
                                aria-label={`Increase ${line.name} quantity`}
                                className="grid size-6 place-items-center rounded-md bg-primary-base text-text-inverse transition hover:bg-primary-hover"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </div>

                          {/* Unit price */}
                          <div className="hidden text-right md:block">
                            <p className="text-sm font-medium text-text-primary">
                              {formatNaira(unitPrice)}
                            </p>
                          </div>

                          {/* Line total */}
                          <div className="flex items-center justify-between md:justify-end">
                            <span className="text-xs text-text-secondary md:hidden">
                              Line total
                            </span>

                            <p className="text-sm font-semibold text-text-primary">
                              {showPrice(line.qty * unitPrice)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeProduct(line.productId)}
                            aria-label={`Remove ${line.name}`}
                            className="hidden size-7 items-center justify-center rounded-lg text-secondary-base transition hover:bg-secondary-base/10 md:flex"
                          >
                            <Trash2 size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => removeProduct(line.productId)}
                            aria-label={`Remove ${line.name}`}
                            className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border-subtle text-xs font-medium text-secondary-base md:hidden"
                          >
                            <Trash2 size={14} />
                            Remove item
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Subtotal */}
              {lines.length > 0 && (
                <div className="flex items-center justify-between border-t border-border-subtle px-4 py-3.5">
                  <span className="text-sm font-medium text-text-secondary">
                    Estimated subtotal
                  </span>

                  <span className="text-base font-bold text-text-primary">
                    {showPrice(total)}
                  </span>
                </div>
              )}

              {/* Mobile invoice totals */}
              <div className="border-t border-border-subtle p-3 lg:hidden">
                <div className="space-y-3 rounded-lg border border-border-subtle bg-background-main p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-text-secondary">
                      Items ({totalQuantity}{' '}
                      {totalQuantity === 1 ? 'unit' : 'units'})
                    </span>

                    <span className="text-sm font-semibold text-text-primary">
                      {showPrice(total)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
                    <span className="text-sm font-semibold text-text-primary">
                      Estimated total
                    </span>

                    <span className="text-base font-bold text-text-primary">
                      {showPrice(total)}
                    </span>
                  </div>

                  <p className="text-xs text-text-tertiary">
                    Final prices and stock are checked on the next screen.
                  </p>
                </div>
              </div>
            </section>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-secondary-base/30 bg-secondary-base/10 px-4 py-3 text-sm font-medium text-secondary-base"
              >
                {error}
              </div>
            )}
          </div>

          {/* Desktop live invoice preview */}
          <aside className="hidden min-w-0 lg:sticky lg:top-5 lg:block">
            {/* Preview label */}
            <p className="mb-2 text-xs font-medium text-text-secondary">
              Live Preview
            </p>

            <div className="overflow-hidden rounded-xl border border-border-default bg-background-main">
              {/* Preview body */}
              <div className="space-y-4 p-3.5">
                {/* Customer identity */}
                <div className="flex min-w-0 items-center gap-3 border-b border-border-subtle pb-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary-base text-sm font-bold text-text-inverse">
                    {customerInitials || 'CU'}
                  </span>

                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-text-primary">
                      {customer?.name || 'Customer name'}
                    </p>

                    <p className="mt-1 break-all text-xs text-text-secondary">
                      {customer?.phone || 'Customer phone number'}
                    </p>
                  </div>
                </div>

                {/* Invoice number and date */}
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-text-primary">
                    <span className="text-text-secondary">Invoice </span>
                    <span className="font-semibold">INV-DRAFT</span>
                  </p>

                  <p className="shrink-0 text-xs text-text-secondary">
                    {today}
                  </p>
                </div>

                {/* Bill to customer */}
                <p className="break-words text-sm text-text-secondary">
                  Bill to{' '}
                  <span className="font-semibold text-text-primary">
                    {customer?.name || 'Customer name'}
                  </span>
                </p>

                {/* Invoice items */}
                {lines.length === 0 ? (
                  <p className="py-4 text-center text-sm text-text-secondary">
                    Added items will appear here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {lines.map((line) => {
                      const product = productsById.get(line.productId);
                      const unitPrice = product?.retailPrice || 0;

                      return (
                        <div
                          key={`${line.productId}-preview`}
                          className="flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="break-words text-sm font-semibold text-text-primary">
                              {line.name}
                            </p>

                            <p className="mt-1 text-xs text-text-secondary">
                              {line.qty} × {showPrice(unitPrice)}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-semibold text-text-primary">
                            {showPrice(line.qty * unitPrice)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Total */}
                <div className="flex items-center justify-between gap-3 rounded-lg bg-text-primary/5 px-3 py-2.5">
                  <span className="text-sm font-medium text-text-secondary">
                    Estimated total
                  </span>

                  <span className="break-words text-sm font-bold text-text-primary">
                    {showPrice(total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop actions below preview */}
            <div className="mt-3 flex flex-col gap-2.5">
              <Button
                type="button"
                onClick={reviewInvoice}
                disabled={saving}
                className="h-11 w-full rounded-full bg-primary-base text-sm font-semibold text-text-inverse hover:bg-primary-hover"
              >
                Review invoice
              </Button>

              <Button
                type="button"
                onClick={saveDraft}
                disabled={saving}
                variant="outline"
                className="h-11 w-full rounded-full border-primary-base bg-background-main text-sm font-semibold text-primary-base hover:bg-primary-subtle"
              >
                {saving ? 'Saving...' : 'Save draft'}
              </Button>
            </div>
          </aside>
        </div>

        {/* Mobile actions only */}
        <div
          data-bottom-bar
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-border-subtle bg-background-main p-3.5 lg:hidden"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col gap-2">
            <Button
              type="button"
              onClick={reviewInvoice}
              disabled={saving}
              className="h-11 w-full rounded-full bg-primary-base text-sm font-semibold text-text-inverse hover:bg-primary-hover"
            >
              Review invoice
            </Button>

            <Button
              type="button"
              onClick={saveDraft}
              disabled={saving}
              variant="outline"
              className="h-11 w-full rounded-full border-primary-base bg-background-main text-sm font-semibold text-primary-base hover:bg-primary-subtle"
            >
              {saving ? 'Saving...' : 'Save draft'}
            </Button>
          </div>
        </div>
      </div>

      {/* Add item modal */}
      {showAddItemModal && chosenLocation && (
        <AddItemModal
          locationId={chosenLocation._id}
          locationName={chosenLocation.name}
          priceListName={priceListName}
          lines={lines}
          priceOf={priceOf}
          onAdd={addProductToInvoice}
          onClose={() => setShowAddItemModal(false)}
        />
      )}
    </div>
  );
}
