// The Add product page. The pieces get added one by one.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import AddProductHeader from "./components/add-product-header";
import AddProductDetails from "./components/add-product-details";
import AddProductPrices from "./components/add-product-prices";
import type { Prices } from "./components/add-product-prices";
import AddProductPriceBreaks from "./components/add-product-price-breaks";
import type { PriceBreak } from "./components/add-product-price-breaks";
import type { NewPriceBreak } from "./components/add-price-break-dialog";
import AddProductOpeningStock, {
  EMPTY_STOCK,
} from "./components/add-product-opening-stock";
import AddProductPreview from "./components/add-product-preview";
import AddProductBottomBar from "./components/add-product-bottom-bar";

// the prices when the form is empty
const EMPTY_PRICES: Prices = { retail: "", semiWholesale: "", bulk: "" };

// the error message for each box that has a problem, empty means no problem
type Errors = { name?: string; category?: string; retail?: string };

export default function AddProductPage() {
  const navigate = useNavigate();

  // the page remembers what the user types, so Save can collect it later
  const [name, setName] = useState("");
  const [soldBy, setSoldBy] = useState("bundle");
  const [category, setCategory] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [prices, setPrices] = useState<Prices>(EMPTY_PRICES);
  // the price breaks the user has added
  const [priceBreaks, setPriceBreaks] = useState<PriceBreak[]>([]);
  // how many the user has put in for each location
  const [stock, setStock] = useState<Record<string, number>>(EMPTY_STOCK);
  // the errors to show, they only appear after Save is clicked
  const [errors, setErrors] = useState<Errors>({});
  // counts every click on Save, so we know when to scroll to an error
  const [saveClicks, setSaveClicks] = useState(0);

  // after Save is clicked, scroll to the first red box that is on the screen
  useEffect(() => {
    if (saveClicks === 0) return;
    // both the desktop and mobile boxes exist, so skip the hidden one
    const firstError = Array.from(
      document.querySelectorAll<HTMLElement>('[aria-invalid="true"]'),
    ).find((box) => box.offsetParent !== null);
    firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [saveClicks]);

  // change the name, and clear its error as soon as something is typed
  const changeName = (value: string) => {
    setName(value);
    if (value.trim() !== "") {
      setErrors((current) => ({ ...current, name: undefined }));
    }
  };

  // change the category, and clear its error as soon as one is picked
  const changeCategory = (value: string) => {
    setCategory(value);
    setErrors((current) => ({ ...current, category: undefined }));
  };

  // change one of the three prices
  const changePrice = (key: keyof Prices, value: string) => {
    setPrices((current) => ({ ...current, [key]: value }));
    // clear the retail error as soon as a price above 0 is typed
    if (key === "retail" && Number(value.replace(/,/g, "")) > 0) {
      setErrors((current) => ({ ...current, retail: undefined }));
    }
  };

  // add a price break to the list, with its own id
  const addPriceBreak = (priceBreak: NewPriceBreak) => {
    setPriceBreaks((current) => [
      ...current,
      { ...priceBreak, id: crypto.randomUUID() },
    ]);
  };

  // remove one price break from the list
  const removePriceBreak = (id: string) => {
    setPriceBreaks((current) => current.filter((item) => item.id !== id));
  };

  // add or take away one at a location, it never goes below 0
  const changeStock = (id: string, amount: number) => {
    setStock((current) => ({
      ...current,
      [id]: Math.max(0, current[id] + amount),
    }));
  };

  // put the whole form back to empty
  const resetForm = () => {
    setName("");
    setSoldBy("bundle");
    setCategory("");
    setPhoto(null);
    setPrices(EMPTY_PRICES);
    setPriceBreaks([]);
    setStock(EMPTY_STOCK);
    setErrors({});
  };

  // collect everything, returns true if it was ready to save
  const collectProduct = () => {
    // the name, the category and the retail price are needed, note down what is wrong
    const newErrors: Errors = {};
    if (name.trim() === "") {
      newErrors.name = "Enter the product name";
    }
    if (category === "") {
      newErrors.category = "Choose a category";
    }
    if (!(Number(prices.retail.replace(/,/g, "")) > 0)) {
      newErrors.retail = "Enter a retail price above ₦0";
    }
    setErrors(newErrors);

    // if anything is wrong, stop here, scroll to it and do not save
    if (Object.keys(newErrors).length > 0) {
      setSaveClicks((count) => count + 1);
      return false;
    }

    const product = {
      name,
      soldBy,
      category,
      photo,
      prices,
      priceBreaks,
      openingStock: stock,
    };

    // TODO: send to the backend
    console.log("Saving product:", product);
    return true;
  };

  // save, then go back to the products list
  const saveProduct = () => {
    if (collectProduct()) navigate("/products");
  };

  // save, then clear the form for the next product
  const saveAndAddAnother = () => {
    if (collectProduct()) resetForm();
  };

  return (
    <div className="flex flex-col gap-[31px] px-1 pb-10 sm:px-0 lg:gap-[42px] lg:pb-0">
      <AddProductHeader />

      {/* the form on the left, the preview and save buttons on the right */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_364.26px] lg:gap-[16.23px]">
        {/* left column */}
        <div className="flex flex-col lg:gap-[16.23px]">
          <AddProductDetails
            name={name}
            onNameChange={changeName}
            nameError={errors.name}
            soldBy={soldBy}
            onSoldByChange={setSoldBy}
            category={category}
            onCategoryChange={changeCategory}
            categoryError={errors.category}
            photo={photo}
            onPhotoChange={setPhoto}
          />
          {/* soldBy is the unit: bundle, yard or piece */}
          <AddProductPrices
            unit={soldBy}
            prices={prices}
            onPriceChange={changePrice}
            retailError={errors.retail}
          />
          <AddProductPriceBreaks
            unit={soldBy}
            productName={name}
            breaks={priceBreaks}
            onAdd={addPriceBreak}
            onRemove={removePriceBreak}
            subtitle="Price drops automatically when a customer buys more"
          />
        </div>

        {/* right column */}
        <AddProductPreview
          name={name}
          photo={photo}
          retailPrice={prices.retail}
          unit={soldBy}
          onSave={saveProduct}
          onSaveAndAddAnother={saveAndAddAnother}
        />

        {/* opening stock sits under the left column */}
        <AddProductOpeningStock
          unit={soldBy}
          quantities={stock}
          onChange={changeStock}
        />
      </div>

      {/* the save buttons at the bottom on mobile */}
      <AddProductBottomBar
        onSave={saveProduct}
        onSaveAndAddAnother={saveAndAddAnother}
      />
    </div>
  );
}
