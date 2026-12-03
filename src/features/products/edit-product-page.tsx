// The Edit product page: the same form as Add product, filled in with the product.
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import AddProductHeader from "./components/add-product-header";
import AddProductDetails from "./components/add-product-details";
import AddProductPrices from "./components/add-product-prices";
import type { Prices } from "./components/add-product-prices";
import AddProductPriceBreaks from "./components/add-product-price-breaks";
import type { PriceBreak } from "./components/add-product-price-breaks";
import type { NewPriceBreak } from "./components/add-price-break-dialog";
import EditProductTryIt from "./components/edit-product-try-it";
import EditProductStock from "./components/edit-product-stock";
import EditProductBottomBar from "./components/edit-product-bottom-bar";
import type { Product } from "./types";
import { SAMPLE_PRODUCTS } from "./data/sample-data";

// the price breaks from the Figma, sample data until the backend is ready
const SAMPLE_BREAKS: PriceBreak[] = [
  { id: "break-1", customer: "retail", quantity: 6, price: "8500" },
  { id: "break-2", customer: "bulk", quantity: 20, price: "8000" },
];

// the error message for each box that has a problem, empty means no problem
type Errors = { name?: string; retail?: string };

// the form, it starts filled in with the product
function EditProductForm({ product }: { product: Product }) {
  const navigate = useNavigate();

  // the price of one customer type, empty if the product has none
  const tierPrice = (label: string) =>
    String(
      product.priceTiers?.find((tier) => tier.label === label)?.price ?? "",
    );

  const [name, setName] = useState(product.name);
  const [soldBy, setSoldBy] = useState<string>(product.unit);
  // "Wax prints" becomes "wax-prints" to match the dropdown
  const [category, setCategory] = useState(
    (product.category ?? "").toLowerCase().replace(/\s+/g, "-"),
  );
  const [photo, setPhoto] = useState<File | null>(null);
  const [prices, setPrices] = useState<Prices>({
    retail: String(product.retailPrice),
    semiWholesale: tierPrice("Semi-wholesale"),
    bulk: tierPrice("Bulk importer"),
  });
  const [priceBreaks, setPriceBreaks] = useState<PriceBreak[]>(
    product.id === "super-wax-ankara" ? SAMPLE_BREAKS : [],
  );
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

  // check the name and the retail price, then go back to the product details
  const saveProduct = () => {
    // note down what is wrong
    const newErrors: Errors = {};
    if (name.trim() === "") {
      newErrors.name = "Enter the product name";
    }
    if (!(Number(prices.retail.replace(/,/g, "")) > 0)) {
      newErrors.retail = "Enter a retail price above ₦0";
    }
    setErrors(newErrors);

    // if anything is wrong, stop here, scroll to it and do not save
    if (Object.keys(newErrors).length > 0) {
      setSaveClicks((count) => count + 1);
      return;
    }

    // for now just log it
    console.log("Saving changes:", {
      name,
      soldBy,
      category,
      prices,
      priceBreaks,
    });
    // TODO: send to the backend
    navigate(`/products/${product.id}`);
  };

  return (
    <div className="flex flex-col gap-[31px] px-1 pb-10 sm:px-0 lg:gap-[42px] lg:pb-0">
      {/* the back button goes to this product's details */}
      <AddProductHeader
        title="Edit product"
        backTo={`/products/${product.id}`}
      />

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
            onCategoryChange={setCategory}
            photo={photo}
            onPhotoChange={setPhoto}
            existingPhoto={product.coverImage ?? product.image}
          />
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
            subtitle="Price drops automatically when a customer buys more."
          />
          {/* mobile only: the stock numbers, just to look at */}
          <EditProductStock unit={soldBy} stock={product.stock} />
        </div>

        {/* right column: the dark green Try it card (desktop only) */}
        <div>
          <EditProductTryIt
            unit={soldBy}
            retailPrice={prices.retail}
            bulkPrice={prices.bulk}
            breaks={priceBreaks}
            onSave={saveProduct}
          />
        </div>
      </div>

      {/* mobile only: the save button that stays at the bottom */}
      <EditProductBottomBar onSave={saveProduct} />
    </div>
  );
}

export default function EditProductPage() {
  // the id from the address, for example /products/super-wax-ankara/edit
  const { productId } = useParams();
  const product = SAMPLE_PRODUCTS.find((item) => item.id === productId);

  if (!product) {
    return <p className="text-[14px] text-text-secondary">Product not found</p>;
  }

  return <EditProductForm product={product} />;
}
