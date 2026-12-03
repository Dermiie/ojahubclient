// The Add or adjust stock page: pick a tab, then change the stock of one product
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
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
import { LOCATIONS, SAMPLE_PRODUCTS } from "./data/sample-data";

export default function AddAdjustStockPage() {
  const navigate = useNavigate();
  // which tab is picked: new stock, fix count or damaged
  const [mode, setMode] = useState<StockMode>("new");
  // the product can come from the address, e.g. /products/stock?product=super-wax-ankara
  const [searchParams] = useSearchParams();
  const startProduct = SAMPLE_PRODUCTS.find(
    (item) => item.id === searchParams.get("product"),
  );
  // the product and the location the user is changing
  const [productId, setProductId] = useState(
    startProduct?.id ?? SAMPLE_PRODUCTS[0].id,
  );
  const [locationId, setLocationId] = useState("stall-3");
  // the number on the big card, each tab keeps its own (starting numbers are from the design)
  const [counts, setCounts] = useState<Record<StockMode, number>>({
    new: 40,
    fix: 13,
    damaged: 2,
  });
  // what happened to the damaged stock
  const [reason, setReason] = useState<StockReason>("Damaged");
  // what the user typed in the note box
  const [note, setNote] = useState("");

  // the picked product and location, and how many the product has there now
  const product =
    SAMPLE_PRODUCTS.find((item) => item.id === productId) ?? SAMPLE_PRODUCTS[0];
  const location = LOCATIONS.find((item) => item.id === locationId);
  const currentStock = product.stock[locationId] ?? 0;

  // changes the number of the picked tab, it can't go below 0
  const changeCount = (value: number) =>
    setCounts({ ...counts, [mode]: Math.max(0, value) });

  // picks another tab and clears the note
  const changeMode = (newMode: StockMode) => {
    setMode(newMode);
    setNote("");
  };

  // ---- numbers for the dark card ----
  const count = counts[mode];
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

  // save the change, then go back to the product page
  const saveStock = () => {
    if (nothingToSave) return;

    console.log("Saving stock change:", {
      productId,
      locationId,
      mode,
      count,
      before: currentStock,
      after,
      // the reason only matters on the Damaged tab
      reason: mode === "damaged" ? reason : undefined,
      note,
    });
    // TODO: send to the backend

    navigate(`/products/${productId}`);
  };

  return (
    <div className="flex flex-col gap-5 px-1 pb-10 sm:px-0 lg:gap-[21px] lg:pb-0">
      {/* the back button goes to where the user came from */}
      <AddProductHeader
        label="Stock"
        title="Add or adjust stock"
        backTo="back"
      />

      {/* left column and the dark card side by side on desktop */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-3">
        {/* the left column stretches to fill the space, so the card never gets pushed off the screen */}
        <div className="flex flex-col gap-5 lg:min-w-0 lg:flex-1">
          <StockTabs mode={mode} onModeChange={changeMode} />
          <StockSelects
            productId={productId}
            onProductChange={setProductId}
            locationId={locationId}
            onLocationChange={setLocationId}
          />
          <StockCounterCard
            mode={mode}
            count={count}
            onCountChange={changeCount}
            currentStock={currentStock}
            after={after}
            loss={loss}
            unit={product.unit}
            locationName={location?.name ?? ""}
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
            label={`${unitText(after)} at ${location?.shortName ?? ""}`}
            pillTone={pillTone}
            pillText={pillText}
            buttonLabel={buttonLabel}
            onSave={saveStock}
            disabled={nothingToSave}
          />
        </div>
      </div>

      {/* the bottom button on mobile */}
      <StockBottomBar
        mode={mode}
        label={buttonLabel}
        onSave={saveStock}
        disabled={nothingToSave}
      />
    </div>
  );
}
