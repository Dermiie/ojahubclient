// Keeps the numbers of the Price profile page: the rows, the open row, the typed boxes and Save.
import { useState } from "react";
import { koboToNaira, nairaToKobo } from "@/lib/money";
import { toast, toastApiError } from "@/lib/toast";
import { useUpdateProduct } from "@/api/products/productsApi";
import type { NewPrice } from "@/api/products/productsApi";
import type { PriceProfile } from "@/api/products/priceProfilesApi";
import type { Product } from "./types";

// the order the profiles show in
const ORDER = ["retail", "semi_wholesale", "bulk_importer"];

// one row: the profile, and its price and minimum for this product (null if not set)
export interface PriceRow {
  profile: PriceProfile;
  price: number | null;
  minimum: number | null;
}

// what is typed in the two boxes
export interface Draft {
  price: string;
  minimum: string;
}

// everything the table and the cards need
export interface PriceProfileEditor {
  rows: PriceRow[];
  // the id of the profile being edited, null means none
  editing: string | null;
  draft: Draft;
  setDraft: (draft: Draft) => void;
  startEdit: (row: PriceRow) => void;
  cancel: () => void;
  canSave: boolean;
  save: () => void;
  saving: boolean;
  error: string;
}

// one price as we send it to the server, the money in kobo
type Tier = { id: string; minimum: number; priceKobo: number };

export function usePriceProfileEditor(
  product: Product,
  profiles: PriceProfile[],
): PriceProfileEditor {
  const update = useUpdateProduct(product.id);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>({ price: "", minimum: "" });
  // a message for the page, empty when all is fine
  const [error, setError] = useState("");

  // the profiles in the right order, unknown ones go last
  const position = (profile: PriceProfile) => {
    const index = ORDER.indexOf(profile.code);
    return index === -1 ? ORDER.length : index;
  };
  const sorted = [...profiles].sort((a, b) => position(a) - position(b));

  // each profile with this product's price and minimum, if it has them
  const rows: PriceRow[] = sorted.map((profile) => {
    const tier = product.serverPrices?.find(
      (item) => item.priceProfileId === profile._id,
    );
    return {
      profile,
      price: tier ? koboToNaira(tier.priceKobo) : null,
      minimum: tier ? tier.minQuantity : null,
    };
  });

  // pencil clicked: open that row and fill the boxes with its numbers
  const startEdit = (row: PriceRow) => {
    setEditing(row.profile._id);
    setError("");
    setDraft({
      price: row.price !== null ? String(row.price) : "",
      // Retail always starts at 1
      minimum:
        row.minimum !== null
          ? String(row.minimum)
          : row.profile.code === "retail"
            ? "1"
            : "",
    });
  };

  // cancel: close the row and throw away what was typed
  const cancel = () => {
    setEditing(null);
    setError("");
  };

  // the price must be above 0 and the minimum at least 1
  const canSave = Number(draft.price) > 0 && Number(draft.minimum) >= 1;

  // save: check the numbers, then send every price of the product to the server
  const save = () => {
    if (!editing || !canSave || update.isPending) return;
    setError("");

    // the prices the product has now, without the row being edited
    const others: Tier[] = (product.serverPrices ?? [])
      .filter((tier) => tier.priceProfileId !== editing)
      .map((tier) => ({
        id: tier.priceProfileId,
        minimum: tier.minQuantity,
        priceKobo: tier.priceKobo,
      }));
    // the row being edited, with the typed numbers
    const edited: Tier = {
      id: editing,
      minimum: Number(draft.minimum),
      priceKobo: nairaToKobo(Number(draft.price)),
    };
    // lowest minimum first
    const tiers = [...others, edited].sort((a, b) => a.minimum - b.minimum);

    // the server's rules: the lowest minimum is 1 and no two minimums are the same
    if (tiers[0].minimum !== 1) {
      setError("The lowest minimum must be 1.");
      return;
    }
    for (let i = 1; i < tiers.length; i++) {
      if (tiers[i].minimum === tiers[i - 1].minimum) {
        setError("Two profiles cannot have the same minimum.");
        return;
      }
    }

    // each price runs up to the next minimum, the last one has no top
    const prices: NewPrice[] = tiers.map((tier, index) => ({
      priceProfileId: tier.id,
      minQuantity: tier.minimum,
      maxQuantity:
        index < tiers.length - 1 ? tiers[index + 1].minimum - 1 : null,
      priceKobo: tier.priceKobo,
    }));

    update.mutate(
      { prices },
      {
        onSuccess: () => {
          toast.success("Prices saved");
          setEditing(null);
        },
        // show what the server said, the row stays open
        onError: (err: unknown) => toastApiError(err),
      },
    );
  };

  return {
    rows,
    editing,
    draft,
    setDraft,
    startEdit,
    cancel,
    canSave,
    save,
    saving: update.isPending,
    error,
  };
}
