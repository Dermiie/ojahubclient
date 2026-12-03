import type { ReactNode } from "react";
import { Check } from "lucide-react";
import {
  DEFAULT_UNIT,
  type Transfer,
  type TransferItem,
} from "@/routes/Dashboard/transfers/transfersApi";
import ProductThumb from "./new/product-thumb";
import { itemKey, totalQuantity } from "./transfer-utils";

interface TransferItemsProps {
  transfer: Transfer;
  // Extra content under the list (desktop only), e.g. the action buttons
  footer?: ReactNode;
  // When set, the "Arrived" amounts can be typed in ("Different amount arrived")
  arrivedDraft?: Record<string, number> | null;
  onArrivedChange?: (key: string, value: number) => void;
}

export default function TransferItems({
  transfer,
  footer,
  arrivedDraft = null,
  onArrivedChange,
}: TransferItemsProps) {
  const { status } = transfer;
  const isTable = status === "in_transit";

  const arrivedInput = (item: TransferItem) => (
    <input
      aria-label={`${item.name} arrived`}
      inputMode="numeric"
      value={arrivedDraft?.[itemKey(item)] ?? item.quantity}
      onChange={(event) => {
        const typed = Number(event.target.value.replace(/\D/g, "")) || 0;
        onArrivedChange?.(itemKey(item), Math.min(typed, item.quantity));
      }}
      className="w-16 rounded-lg border border-border-default bg-background-main px-2 py-1 text-right text-b2-regular font-semibold text-text-primary outline-none focus:border-primary-base"
    />
  );

  return (
    <section className="md:rounded-2xl md:border md:border-border-subtle md:bg-background-main md:p-5">
      <h2 className="text-h5-semibold text-text-primary">Items</h2>
      {isTable && (
        <p className="mt-0.5 hidden text-b3-regular text-text-secondary md:block">
          {totalQuantity(transfer.items)} {DEFAULT_UNIT}
        </p>
      )}

      {isTable && (
        <div className="mt-4 hidden grid-cols-[1fr_80px_80px] gap-3 border-b border-border-subtle pb-2 text-b3-regular text-text-secondary md:grid">
          <span>Product</span>
          <span className="text-right">Sent</span>
          <span className="text-right">Arrived</span>
        </div>
      )}

      <ul className="mt-2">
        {transfer.items.map((item) => {
          const isEditing = isTable && arrivedDraft !== null;
          const arrived = item.arrivedQuantity ?? item.quantity;

          return (
            <li
              key={itemKey(item)}
              className={`grid items-center gap-3 border-b border-border-subtle py-3 last:border-b-0 ${
                isTable
                  ? "grid-cols-[1fr_auto] md:grid-cols-[1fr_80px_80px]"
                  : "grid-cols-[1fr_auto]"
              }`}
            >
              <div className="flex items-center gap-3">
                <ProductThumb name={item.name} imageUrl={item.imageUrl} />
                <span className="text-b2-regular font-semibold text-text-primary">
                  {item.name}
                </span>
              </div>

              {status === "received" ? (
                <span className="flex items-center gap-1 text-b2-regular font-semibold text-text-primary">
                  <Check
                    size={14}
                    aria-hidden="true"
                    className="text-primary-base"
                  />
                  {arrived} of {item.quantity}
                </span>
              ) : (
                <span
                  className={`text-right ${
                    status === "pending"
                      ? "text-xl font-bold text-text-primary"
                      : "text-b2-regular font-semibold text-text-primary"
                  }`}
                >
                  {item.quantity}
                </span>
              )}

              {isTable && (
                <span className="hidden text-right text-b2-regular font-semibold text-text-primary md:block">
                  {isEditing ? arrivedInput(item) : arrived}
                </span>
              )}

              {/* Phones have no Arrived column, so the amount gets its own row */}
              {isEditing && (
                <label className="col-span-2 flex items-center justify-between text-b3-regular text-text-secondary md:hidden">
                  Arrived
                  {arrivedInput(item)}
                </label>
              )}
            </li>
          );
        })}
      </ul>

      {footer && <div className="mt-4 hidden md:block">{footer}</div>}
    </section>
  );
}
