import { Minus, Plus, X } from "lucide-react";
import {
  DEFAULT_UNIT,
  type LocationProduct,
} from "@/routes/Dashboard/transfers/transfersApi";
import ProductThumb from "./product-thumb";

export interface MoveItem {
  product: LocationProduct;
  quantity: number;
}

// "bundles" -> "Bundles"
const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

interface QuantityStepperProps {
  name: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

function QuantityStepper({ name, value, max, onChange }: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-xl bg-background-card p-1">
      <button
        type="button"
        aria-label={`Decrease ${name}`}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-background-main text-text-primary disabled:opacity-40"
      >
        <Minus size={14} aria-hidden="true" />
      </button>

      <input
        aria-label={`${name} quantity`}
        inputMode="numeric"
        value={value}
        onChange={(event) => {
          const typed = Number(event.target.value.replace(/\D/g, ""));
          onChange(Math.min(Math.max(typed || 1, 1), max));
        }}
        className="w-14 bg-transparent text-center text-b2-regular font-bold text-text-primary outline-none md:w-10"
      />

      <button
        type="button"
        aria-label={`Increase ${name}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-text-primary text-text-inverse disabled:opacity-40"
      >
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

interface MoveStockItemsProps {
  items: MoveItem[];
  fromName: string | null;
  canAdd: boolean; // false until a From location is chosen
  onAddClick: () => void;
  onChangeQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export default function MoveStockItems({
  items,
  fromName,
  canAdd,
  onAddClick,
  onChangeQuantity,
  onRemove,
}: MoveStockItemsProps) {
  return (
    <section className="md:rounded-2xl md:border md:border-border-subtle md:bg-background-main md:p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-b1-medium font-semibold text-text-primary md:text-b2-regular">
          What&apos;s moving
        </h2>

        <button
          type="button"
          onClick={onAddClick}
          disabled={!canAdd}
          className="hidden items-center gap-1.5 rounded-xl border border-dashed border-border-default px-3 py-1.5 text-b3-regular font-semibold text-text-primary disabled:cursor-not-allowed disabled:opacity-50 md:flex"
        >
          <Plus size={14} aria-hidden="true" />
          Add product
        </button>
      </div>

      <div className="mt-3">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border-default px-4 py-8 text-center text-b2-regular text-text-secondary md:border-0">
            {canAdd
              ? "No products yet. Tap Add product to choose what to move."
              : "Choose where you are moving from, then add products."}
          </p>
        ) : (
          <>
            {/* Desktop: table */}
            <div className="hidden md:block">
              <div className="grid grid-cols-[1fr_90px_150px_32px] gap-3 border-b border-border-subtle pb-2 text-b3-regular text-text-secondary">
                <span>Product</span>
                <span>Available</span>
                <span>Quantity</span>
                <span />
              </div>

              <ul>
                {items.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="grid grid-cols-[1fr_90px_150px_32px] items-center gap-3 border-b border-border-subtle py-3 last:border-b-0"
                  >
                    <div className="flex items-center gap-3">
                      <ProductThumb
                        name={product.name}
                        imageUrl={product.imageUrl}
                      />
                      <span>
                        <span className="block text-b2-regular font-semibold text-text-primary">
                          {product.name}
                        </span>
                        <span className="block text-b3-regular text-text-secondary">
                          {product.unit ?? DEFAULT_UNIT}
                        </span>
                      </span>
                    </div>

                    <span className="text-b2-regular text-text-primary">
                      {product.available}
                    </span>

                    <QuantityStepper
                      name={product.name}
                      value={quantity}
                      max={product.available}
                      onChange={(value) => onChangeQuantity(product.id, value)}
                    />

                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-background-card text-icon-grey"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mobile: cards */}
            <ul className="flex flex-col gap-3 md:hidden">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="rounded-2xl border border-border-subtle bg-background-main p-3"
                >
                  <div className="flex items-center gap-3">
                    <ProductThumb
                      name={product.name}
                      imageUrl={product.imageUrl}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-b2-regular font-semibold text-text-primary">
                        {product.name}
                      </p>
                      <p className="text-b3-regular text-text-secondary">
                        {product.available} available at {fromName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-background-card text-icon-grey"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-b3-regular text-text-secondary">
                      {capitalize(product.unit ?? DEFAULT_UNIT)} to move
                    </span>
                    <QuantityStepper
                      name={product.name}
                      value={quantity}
                      max={product.available}
                      onChange={(value) => onChangeQuantity(product.id, value)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Mobile: add button under the list */}
      <button
        type="button"
        onClick={onAddClick}
        disabled={!canAdd}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#A8B0AB] py-3 text-b2-regular font-semibold text-text-primary disabled:cursor-not-allowed disabled:opacity-50 md:hidden"
      >
        <Plus size={16} aria-hidden="true" />
        {items.length === 0 ? "Add product" : "Add another product"}
      </button>
    </section>
  );
}
