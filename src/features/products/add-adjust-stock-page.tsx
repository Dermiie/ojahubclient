// The Add or adjust stock page: pick a tab, then change the stock of one product
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { parseApiError } from "@/api/api";
import { useProducts } from "@/api/products/productsApi";
import { toStockLocation, useLocations } from "@/api/locations/locationsApi";
import { useAdjustStock } from "@/api/stock/stockApi";
import type { DamagedReason, StockAdjustType } from "@/api/stock/stockApi";
import { toast, toastApiError } from "@/lib/toast";
import AddProductHeader from "./components/add-product-header";
import StockTabs, { type StockMode } from "./components/stock-tabs";
import StockSelects from "./components/stock-selects";
import StockCounterCard from "./components/stock-counter-card";
import StockReasonChips, {
  type StockReason,
} from "./components/stock-reason-chips";
import StockNote from "./components/stock-note";
import StockSummaryCard from "./components/stock-summary-card";
import StockBottomBar from "./components/stock-bottom-bar";
import { useProductStock } from "./use-product-stock";
import type { Product } from "./types";

// the name the server uses for each tab
const TYPE_FOR_MODE: Record<StockMode, StockAdjustType> = {
  new: "new_stock",
  fix: "count_correction",
  damaged: "damaged",
};

// the server does not accept a longer note than this
const MAX_NOTE_LENGTH = 300;

export default function AddAdjustStockPage() {
  const navigate = useNavigate();
  // which tab is picked: new stock, fix count or damaged
  const [mode, setMode] = useState<StockMode>("new");
  // the product can come from the address, e.g. /products/stock?product=<the product id>
  const [searchParams] = useSearchParams();

  // sends the stock change to the server
  const adjustStock = useAdjustStock();
  // true while the change is being sent, the save buttons use this
  const saving = adjustStock.isPending;
  // a message at the top of the page, empty when all is fine
  const [saveError, setSaveError] = useState("");

  // the products to pick from (the most the server gives in one go), with their stock put in
  const { data: productsData, isLoading: productsLoading } = useProducts({
    page: 1,
    limit: 100,
  });
  const { stock, lowLevel } = useProductStock();
  const products: Product[] = (productsData?.products ?? []).map((item) => ({
    ...item,
    stock: stock[item.id] ?? {},
    // the server's default is 15 and the table says "under the level", so 16
    lowStockLevel: lowLevel[item.id] ?? 16,
  }));

  // the active locations, and the default one (from onboarding)
  const { data: apiLocations = [], isLoading: locationsLoading } = useLocations(
    { isActive: true },
  );
  const locations = apiLocations.map(toStockLocation);
  const defaultLocationId =
    apiLocations.find((item) => item.isDefault)?._id ??
    apiLocations[0]?._id ??
    "";

  // what the user picked, empty until they pick something
  const [pickedProductId, setPickedProductId] = useState<string | null>(null);
  const [pickedLocationId, setPickedLocationId] = useState<string | null>(null);
  // the number on the big card, each tab keeps its own, empty until the user changes it
  const [counts, setCounts] = useState<Partial<Record<StockMode, number>>>({});
  // what happened to the damaged stock
  const [reason, setReason] = useState<StockReason>("Damaged");
  // what the user typed in the note box
  const [note, setNote] = useState("");

  // the product: the picked one, the one from the address, or the first one
  const startProductId = products.find(
    (item) => item.id === searchParams.get("product"),
  )?.id;
  const productId = pickedProductId ?? startProductId ?? products[0]?.id ?? "";
  // the location: the picked one, or the default one
  const locationId = pickedLocationId ?? defaultLocationId;

  // the picked product and location
  const product = products.find((item) => item.id === productId);
  const location = locations.find((item) => item.id === locationId);

  // picks another product or location, the numbers start again
  const pickProduct = (id: string) => {
    setPickedProductId(id);
    setCounts({});
  };
  const pickLocation = (id: string) => {
    setPickedLocationId(id);
    setCounts({});
  };

  // changes the number of the picked tab, it can't go below 0
  const changeCount = (value: number) =>
    setCounts({ ...counts, [mode]: Math.max(0, value) });

  // picks another tab and clears the note
  const changeMode = (newMode: StockMode) => {
    setMode(newMode);
    setNote("");
    setSaveError("");
  };

  // the page needs a product and a location to work
  if (!product || !location) {
    return (
      <div className="flex flex-col gap-5 px-1 pb-10 sm:px-0 lg:gap-[21px] lg:pb-0">
        <AddProductHeader
          label="Stock"
          title="Add or adjust stock"
          backTo="back"
        />
        <p className="text-[14px] leading-[1.3] text-text-secondary">
          {productsLoading || locationsLoading
            ? "Loading..."
            : "You need at least one product and one location to change stock."}
        </p>
      </div>
    );
  }

  // how many the product has at the picked location now
  const currentStock = product.stock[locationId] ?? 0;

  // ---- numbers for the dark card ----
  // New stock and Damaged start at 0, Fix count starts at what is there now
  const count = counts[mode] ?? (mode === "fix" ? currentStock : 0);
  const low = product.lowStockLevel;

  // "bundle" becomes "bundles" when the number is not 1
  const unitText = (n: number) => (n === 1 ? product.unit : `${product.unit}s`);

  // how many the product will have after saving
  const after =
    mode === "new"
      ? currentStock + count
      : mode === "fix"
        ? count
        : Math.max(0, currentStock - count);

  // the money lost on the Damaged tab
  const loss = count * product.retailPrice;

  // the pill under the numbers, left empty when the design has nothing for that case
  let pillTone: "good" | "warn" | "loss" | undefined;
  let pillText: string | undefined;
  if (mode === "new" && currentStock < low && after >= low) {
    pillTone = "good";
    pillText = "No longer running low";
  } else if (mode === "fix" && count < currentStock) {
    pillTone = "warn";
    pillText = `${currentStock - count} fewer than expected${
      count < low ? " . still running low" : ""
    }`;
  } else if (mode === "damaged" && count > 0) {
    pillTone = "loss";
    pillText = `₦${loss.toLocaleString("en-NG")} written off as a loss`;
  }

  // the text inside the white button
  const buttonLabel =
    mode === "new"
      ? `Add ${count} ${unitText(count)}`
      : mode === "fix"
        ? `Save count: ${count} ${unitText(count)}`
        : `Remove ${count} ${unitText(count)}`;

  // nothing to save when the count is 0, or when a fixed count matches what is there now
  const nothingToSave = mode === "fix" ? count === currentStock : count === 0;

  // send the change to the server, then go back to the product page
  const saveStock = () => {
    // do nothing if it is already saving, so a double click cannot save twice
    if (nothingToSave || saving) return;
    setSaveError("");

    // the server does not take a longer note
    if (note.trim().length > MAX_NOTE_LENGTH) {
      setSaveError(`The note can be ${MAX_NOTE_LENGTH} characters at most.`);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    adjustStock.mutate(
      {
        productId,
        locationId,
        type: TYPE_FOR_MODE[mode],
        quantity: count,
        // the reason only matters on the Damaged tab, the server wants it in small letters
        reason:
          mode === "damaged"
            ? (reason.toLowerCase() as DamagedReason)
            : undefined,
        note: note.trim() === "" ? undefined : note.trim(),
      },
      {
        // show what the server said, e.g. "Stock added"
        onSuccess: (result) => {
          toast.success(result.message);
          navigate(`/products/${productId}`);
        },
        onError: (error: unknown) => {
          // our own words for a problem with one box, the server's words for the rest
          const { fieldErrors } = parseApiError(error);
          if (fieldErrors.note) {
            setSaveError(
              `The note can be ${MAX_NOTE_LENGTH} characters at most.`,
            );
          } else if (fieldErrors.reason) {
            setSaveError("Choose what happened to the stock.");
          } else if (fieldErrors.quantity) {
            setSaveError("Enter a number above 0 to change the stock by.");
          } else {
            toastApiError(error);
          }
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-5 px-1 pb-10 sm:px-0 lg:gap-[21px] lg:pb-0">
      {/* the back button goes to where the user came from */}
      <AddProductHeader
        label="Stock"
        title="Add or adjust stock"
        backTo="back"
      />

      {/* a message from the page, only when something needs fixing */}
      {saveError && (
        <p className="text-[14px] leading-[1.3] text-[#B42318]">{saveError}</p>
      )}

      {/* left column and the dark card side by side on desktop */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-3">
        {/* the left column stretches to fill the space, so the card never gets pushed off the screen */}
        <div className="flex flex-col gap-5 lg:min-w-0 lg:flex-1">
          <StockTabs mode={mode} onModeChange={changeMode} />
          <StockSelects
            products={products}
            locations={locations}
            productId={productId}
            onProductChange={pickProduct}
            locationId={locationId}
            onLocationChange={pickLocation}
          />
          <StockCounterCard
            mode={mode}
            count={count}
            onCountChange={changeCount}
            currentStock={currentStock}
            after={after}
            loss={loss}
            unit={product.unit}
            locationName={location.name}
          />
          {/* only the Damaged tab asks what happened */}
          {mode === "damaged" && (
            <StockReasonChips reason={reason} onReasonChange={setReason} />
          )}
          <StockNote mode={mode} value={note} onChange={setNote} />
        </div>

        {/* the card starts 54px below the top of the tabs, and keeps its own size */}
        <div className="lg:mt-[54px] lg:shrink-0">
          <StockSummaryCard
            mode={mode}
            before={currentStock}
            after={after}
            label={`${unitText(after)} at ${location.shortName}`}
            pillTone={pillTone}
            pillText={pillText}
            buttonLabel={saving ? "Saving..." : buttonLabel}
            onSave={saveStock}
            disabled={nothingToSave || saving}
          />
        </div>
      </div>

      {/* the bottom button on mobile */}
      <StockBottomBar
        mode={mode}
        label={saving ? "Saving..." : buttonLabel}
        onSave={saveStock}
        disabled={nothingToSave || saving}
      />
    </div>
  );
}
