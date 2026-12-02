import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Link } from "react-router";
import type { LocationProduct } from "@/routes/Dashboard/transfers/transfersApi";
import Modal from "./modal";
import ProductThumb from "./product-thumb";

interface AddProductDialogProps {
  open: boolean;
  onClose: () => void;
  fromName: string;
  products: LocationProduct[];
  isLoading: boolean;
  addedIds: string[];
  onAdd: (product: LocationProduct) => void;
}

export default function AddProductDialog({
  open,
  onClose,
  fromName,
  products,
  isLoading,
  addedIds,
  onAdd,
}: AddProductDialogProps) {
  const [search, setSearch] = useState("");

  const visible = products.filter((product) =>
    product.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add item"
      grabHandle
      subtitle={`Stock available at ${fromName}`}
    >
      <label className="relative block">
        <span className="sr-only">Search products</span>
        <Search
          size={16}
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search product name"
          className="w-full rounded-xl bg-background-card py-2.5 pl-9 pr-3 text-b2-regular outline-none focus:ring-1 focus:ring-primary-base"
        />
      </label>

      <ul className="mt-3 max-h-[50vh] overflow-y-auto">
        {isLoading ? (
          <li className="py-6 text-center text-b2-regular text-text-tertiary">
            Loading products...
          </li>
        ) : visible.length === 0 ? (
          <li className="py-6 text-center text-b2-regular text-text-tertiary">
            No products found.
          </li>
        ) : (
          visible.map((product) => {
            const isAdded = addedIds.includes(product.id);
            const isOutOfStock = product.available === 0;

            return (
              <li
                key={product.id}
                className="flex items-center gap-3 border-b border-border-subtle py-3 last:border-b-0"
              >
                <ProductThumb name={product.name} imageUrl={product.imageUrl} />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-b2-regular font-semibold text-text-primary">
                    {product.name}
                  </p>
                  <p className="text-b3-regular text-text-secondary">
                    {isOutOfStock
                      ? `none at ${fromName}`
                      : `${product.available} at ${fromName}`}
                  </p>
                </div>

                {isAdded ? (
                  <span className="rounded-full bg-primary-light px-2.5 py-1 text-b3-medium text-primary-base">
                    Added
                  </span>
                ) : isOutOfStock ? (
                  <span className="text-b3-regular text-text-tertiary">
                    Out of stock
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAdd(product)}
                    aria-label={`Add ${product.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-text-primary text-text-inverse"
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })
        )}
      </ul>

      <Link
        to="/products"
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-border-default py-3 text-b2-regular font-semibold text-primary-base hover:bg-background-card"
      >
        <Plus size={16} aria-hidden="true" />
        Create a new product
      </Link>
    </Modal>
  );
}
