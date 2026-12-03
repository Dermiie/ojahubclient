import { useState } from "react";
import { ArrowRight, ChevronLeft, Info } from "lucide-react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { parseApiError } from "@/api/api";
import {
  DEFAULT_UNIT,
  useCreateTransfer,
  useLocationProducts,
  useLocations,
  useTransfer,
  useUpdateTransfer,
  type LocationProduct,
  type Transfer,
} from "@/routes/Dashboard/transfers/transfersApi";
import AddProductDialog from "@/routes/Dashboard/transfers/new/add-product-dialog";
import LocationBar from "@/routes/Dashboard/transfers/new/location-bar";
import MoveStockItems, {
  type MoveItem,
} from "@/routes/Dashboard/transfers/new/move-stock-items";

interface SelectedItem {
  productId: string;
  quantity: number;
}

// Starts empty for "Move stock", or filled in with a pending transfer when editing it
function MoveStockForm({ initial }: { initial?: Transfer }) {
  const navigate = useNavigate();

  const [fromId, setFromId] = useState<string | null>(initial?.fromId ?? null);
  const [toId, setToId] = useState<string | null>(initial?.toId ?? null);
  const [selected, setSelected] = useState<SelectedItem[]>(
    initial?.items.flatMap((item) =>
      item.productId
        ? [{ productId: item.productId, quantity: item.quantity }]
        : [],
    ) ?? [],
  );
  const [isAddOpen, setIsAddOpen] = useState(false);

  const { data: locations = [] } = useLocations();
  const { data: products = [], isLoading: isLoadingProducts } =
    useLocationProducts(fromId);
  const create = useCreateTransfer();
  const update = useUpdateTransfer();

  const fromName = locations.find((l) => l.id === fromId)?.name ?? "the source";
  const toName =
    locations.find((l) => l.id === toId)?.name ?? "the destination";

  // Join the chosen quantities with the product details from the From location
  const items: MoveItem[] = selected.flatMap((entry) => {
    const product = products.find((p) => p.id === entry.productId);
    return product ? [{ product, quantity: entry.quantity }] : [];
  });
  const total = items.reduce((sum, item) => sum + item.quantity, 0);

  // "60 bundles" when every product is counted in bundles; "60 items" for a mix
  const units = new Set(items.map((item) => item.product.unit ?? DEFAULT_UNIT));
  const unitLabel = units.size > 1 ? "items" : ([...units][0] ?? DEFAULT_UNIT);

  const isBusy = create.isPending || update.isPending;
  const sendingNow = create.isPending
    ? create.variables?.sendNow
    : update.variables?.input.sendNow;
  const canSubmit = Boolean(fromId && toId) && items.length > 0 && !isBusy;
  const isSending = isBusy && sendingNow === true;
  const isSaving = isBusy && sendingNow === false;

  const saveFailed = create.isError || update.isError;
  const saveError = create.isError ? create.error : update.error;
  const title = initial ? "Edit transfer" : "Move stock";

  // Products and quantities depend on the From location, so changing it starts the list again
  const changeFrom = (id: string) => {
    setFromId(id);
    setSelected([]);
  };

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
    setSelected([]);
  };

  const addProduct = (product: LocationProduct) => {
    setSelected((previous) =>
      previous.some((entry) => entry.productId === product.id)
        ? previous
        : [...previous, { productId: product.id, quantity: 1 }],
    );
  };

  const changeQuantity = (productId: string, quantity: number) => {
    setSelected((previous) =>
      previous.map((entry) =>
        entry.productId === productId ? { ...entry, quantity } : entry,
      ),
    );
  };

  const removeProduct = (productId: string) => {
    setSelected((previous) =>
      previous.filter((entry) => entry.productId !== productId),
    );
  };

  const submit = (sendNow: boolean) => {
    if (!fromId || !toId || !canSubmit) return;

    const input = {
      fromId,
      toId,
      items: items.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      })),
      sendNow,
    };
    const openDetails = (transfer: Transfer) =>
      navigate(`/transfers/${transfer.id}`);

    if (initial) {
      update.mutate({ id: initial.id, input }, { onSuccess: openDetails });
    } else {
      create.mutate(input, { onSuccess: openDetails });
    }
  };

  return (
    <div className="p-4 md:p-0 md:[zoom:0.8]">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/transfers"
          aria-label="Back to transfers"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-background-main text-text-primary"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </Link>

        <div>
          <p className="hidden text-b3-regular text-text-secondary md:block">
            Transfers
          </p>
          <h1 className="text-xl font-bold text-text-primary">{title}</h1>
        </div>
      </div>

      {saveFailed && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-b2-regular text-red-700"
        >
          {initial
            ? "Could not save your changes."
            : "Could not create this transfer."}{" "}
          {parseApiError(saveError).message}
        </p>
      )}

      <div className="mt-4 md:grid md:grid-cols-[minmax(0,1fr)_300px] md:items-start md:gap-4">
        <div className="flex flex-col gap-5">
          <LocationBar
            locations={locations}
            fromId={fromId}
            toId={toId}
            onChangeFrom={changeFrom}
            onChangeTo={setToId}
            onSwap={swap}
          />

          <MoveStockItems
            items={items}
            fromName={fromId ? fromName : null}
            canAdd={Boolean(fromId)}
            onAddClick={() => setIsAddOpen(true)}
            onChangeQuantity={changeQuantity}
            onRemove={removeProduct}
          />
        </div>

        {/* Summary: desktop */}
        <aside className="relative isolate hidden overflow-hidden rounded-2xl bg-[#14452F] p-5 text-text-inverse md:block">
          {/* Faint circles in the top right corner, as in the design */}
          {[72, 120, 168].map((size) => (
            <span
              key={size}
              aria-hidden="true"
              className="pointer-events-none absolute -z-10 rounded-full border border-white opacity-10"
              style={{
                width: size,
                height: size,
                top: 34 - size / 2,
                right: 18 - size / 2,
              }}
            />
          ))}

          <p className="text-b3-regular text-white/70">Summary</p>
          <p className="mt-3 text-4xl font-bold">{total}</p>
          <p className="text-b3-regular text-white/70">
            {unitLabel} · {items.length}{" "}
            {items.length === 1 ? "product" : "products"}
          </p>

          <div className="mt-4 space-y-2 rounded-xl bg-white/10 p-3 text-b3-regular leading-relaxed">
            <p>
              <strong>Send now:</strong> {total} leave {fromName} right away.
            </p>
            <p>
              <strong>Save for later:</strong> nothing leaves until you tap
              &quot;Mark as sent&quot;.
            </p>
            <p>
              <strong>When it arrives:</strong> {total} are added to {toName}{" "}
              after you confirm.
            </p>
          </div>

          <button
            type="button"
            onClick={() => submit(true)}
            disabled={!canSubmit}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-background-main py-2.5 text-b2-regular font-semibold text-[#14452F] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSending ? (
              "Sending..."
            ) : (
              <>
                Send now <ArrowRight size={14} aria-hidden="true" />
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => submit(false)}
            disabled={!canSubmit}
            className="mt-2 w-full rounded-full border border-white/50 py-2.5 text-b2-regular font-semibold text-text-inverse disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save for later"}
          </button>
        </aside>
      </div>

      {/* Bottom section: mobile */}
      <div className="mt-5 flex flex-col gap-4 md:hidden">
        <p className="flex gap-2 rounded-2xl bg-background-card p-3 text-b3-regular leading-relaxed text-icon-grey">
          <Info size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>
            Stock leaves {fromName} as soon as you send. It&apos;s added to{" "}
            {toName} only when someone confirms it arrived.
          </span>
        </p>

        <div>
          <p className="text-b3-regular text-text-secondary">Moving</p>
          <p className="text-b1-medium font-bold text-text-primary">
            {total} {unitLabel}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => submit(true)}
            disabled={!canSubmit}
            className="rounded-full bg-primary-base py-3 text-b2-regular font-semibold text-text-inverse hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSending ? "Sending..." : "Send now"}
          </button>
          <button
            type="button"
            onClick={() => submit(false)}
            disabled={!canSubmit}
            className="rounded-full border border-primary-base bg-background-main py-3 text-b2-regular font-semibold text-primary-base disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save for later"}
          </button>
        </div>
      </div>

      <AddProductDialog
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        fromName={fromName}
        products={products}
        isLoading={isLoadingProducts}
        addedIds={selected.map((entry) => entry.productId)}
        onAdd={addProduct}
      />
    </div>
  );
}

export default function MoveStock() {
  const { transferId } = useParams();
  const { data: transfer, isPending, isError } = useTransfer(transferId);

  if (!transferId) return <MoveStockForm />;

  if (isPending) {
    return (
      <div className="p-4 md:p-0 md:[zoom:0.8]">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-background-card" />
        <div className="mt-5 h-40 animate-pulse rounded-2xl bg-background-card" />
      </div>
    );
  }

  if (isError || !transfer) {
    return (
      <div className="flex flex-col items-center gap-3 p-10 text-center">
        <h1 className="text-xl font-bold text-text-primary">
          We could not load this transfer
        </h1>
        <Link
          to="/transfers"
          className="text-b2-regular font-semibold text-primary-base hover:underline"
        >
          Back to transfers
        </Link>
      </div>
    );
  }

  // Only a transfer that has not been sent can be edited
  if (transfer.status !== "pending") {
    return <Navigate to={`/transfers/${transfer.id}`} replace />;
  }

  return <MoveStockForm key={transfer.id} initial={transfer} />;
}
