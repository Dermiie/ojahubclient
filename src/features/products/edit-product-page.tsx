// The Edit product page: the same form as Add product, filled in with the product.
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { isAxiosError } from "axios";
import { parseApiError } from "@/api/api";
import { nairaToKobo } from "@/lib/money";
import { toast, toastApiError } from "@/lib/toast";
import {
  useProduct,
  useUpdateProduct,
  useUploadProductImage,
} from "@/api/products/productsApi";
import type { ProductChanges } from "@/api/products/productsApi";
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

// the error message for each box that has a problem, empty means no problem
type Errors = { name?: string; category?: string; retail?: string };

// the photo types the server accepts, and the biggest size (5MB)
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

// the form, it starts filled in with the product
function EditProductForm({ product }: { product: Product }) {
  const navigate = useNavigate();

  // sends the changes and the new photo to the server
  const update = useUpdateProduct(product.id);
  const uploadImage = useUploadProductImage();
  // true while the changes or the photo are being sent, the save buttons use this
  const saving = update.isPending || uploadImage.isPending;
  // a message at the top of the page, empty when all is fine
  const [saveError, setSaveError] = useState("");

  // the price of one customer type, empty if the product has none
  const tierPrice = (label: string) =>
    String(
      product.priceTiers?.find((tier) => tier.label === label)?.price ?? "",
    );

  const [name, setName] = useState(product.name);
  const [soldBy, setSoldBy] = useState<string>(product.unit);
  // the category is the exact name the server uses, like "Phones"
  const [category, setCategory] = useState(product.category ?? "");
  const [photo, setPhoto] = useState<File | null>(null);
  const [prices, setPrices] = useState<Prices>({
    retail: String(product.retailPrice),
    semiWholesale: tierPrice("Semi-wholesale"),
    bulk: tierPrice("Bulk importer"),
  });
  // price breaks are not saved on the server yet, so we start empty
  const [priceBreaks, setPriceBreaks] = useState<PriceBreak[]>([]);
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

  // show a message at the top of the page
  const showError = (message: string) => {
    setSaveError(message);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // send the changes, then the photo, then go back to the product details
  const sendChanges = async (changes: ProductChanges) => {
    const hasChanges = Object.keys(changes).length > 0;

    // the changes first, if there are any
    if (hasChanges) {
      try {
        await update.mutateAsync(changes);
      } catch (error) {
        // show what the server said, as a toast
        toastApiError(error);
        return;
      }
    }

    // then the new photo, if one was picked
    if (photo) {
      try {
        await uploadImage.mutateAsync({ productId: product.id, file: photo });
      } catch (error) {
        toastApiError(
          error,
          "Your changes were saved, but the photo did not upload",
        );
        showError(
          "Your changes are saved. Press Save again to try the photo again.",
        );
        return;
      }
    }

    // only say saved if something was really sent
    if (hasChanges || photo) toast.success("Changes saved");
    navigate(`/products/${product.id}`);
  };

  // check the form, work out what changed, and send only that
  const saveProduct = () => {
    // do nothing if it is already saving, so a double click cannot save twice
    if (saving) return;
    setSaveError("");

    // note down what is wrong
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
      return;
    }

    // check the photo now, so we never save changes and then fail on its photo
    if (
      photo &&
      (!PHOTO_TYPES.includes(photo.type) || photo.size > MAX_PHOTO_SIZE)
    ) {
      showError("The photo must be a JPG, PNG or WEBP, and under 5MB.");
      return;
    }

    // only the things that are different from the saved product
    const changes: ProductChanges = {};
    if (name.trim() !== product.name) changes.name = name.trim();
    if (soldBy !== product.unit) changes.unit = soldBy;
    if (category !== (product.category ?? "")) changes.category = category;

    // the retail price is the lowest tier, if it changed we send all the tiers
    // (the server replaces every tier when it gets prices)
    const tiers = [...(product.serverPrices ?? [])].sort(
      (a, b) => a.minQuantity - b.minQuantity,
    );
    const newRetailKobo = nairaToKobo(Number(prices.retail));
    if (tiers.length > 0 && newRetailKobo !== tiers[0].priceKobo) {
      changes.prices = tiers.map((tier, index) => ({
        priceProfileId: tier.priceProfileId,
        minQuantity: tier.minQuantity,
        maxQuantity: tier.maxQuantity,
        priceKobo: index === 0 ? newRetailKobo : tier.priceKobo,
      }));
    }

    // TODO: semi-wholesale, bulk and price breaks
    sendChanges(changes);
  };

  return (
    <div className="flex flex-col gap-[31px] px-1 pb-10 sm:px-0 lg:gap-[42px] lg:pb-0">
      {/* the back button goes to this product's details */}
      <AddProductHeader
        title="Edit product"
        backTo={`/products/${product.id}`}
      />

      {/* a message from the page, only when something needs fixing */}
      {saveError && (
        <p className="text-[14px] leading-[1.3] text-[#B42318]">{saveError}</p>
      )}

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
            existingPhoto={product.coverImage ?? product.image}
          />
          {/* the product is saved, so Manage profiles can open its Price profile page */}
          <AddProductPrices
            unit={soldBy}
            prices={prices}
            onPriceChange={changePrice}
            retailError={errors.retail}
            productId={product.id}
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
          <EditProductStock unit={soldBy} />
        </div>

        {/* right column: the dark green Try it card (desktop only) */}
        <div>
          <EditProductTryIt
            unit={soldBy}
            retailPrice={prices.retail}
            bulkPrice={prices.bulk}
            breaks={priceBreaks}
            saving={saving}
            onSave={saveProduct}
          />
        </div>
      </div>

      {/* mobile only: the save button that stays at the bottom */}
      <EditProductBottomBar saving={saving} onSave={saveProduct} />
    </div>
  );
}

// what shows while the product is loading: grey boxes in the shape of the form
function EditProductLoading() {
  return (
    <div className="flex flex-col gap-[31px] px-1 sm:px-0 lg:gap-[42px]">
      {/* back button and title */}
      <div className="flex items-center gap-[14px]">
        <div className="size-[44px] animate-pulse rounded-full bg-border-subtle" />
        <div className="h-[22px] w-[160px] animate-pulse rounded-full bg-border-subtle" />
      </div>

      <div className="grid grid-cols-1 gap-[16.23px] lg:grid-cols-[1fr_364.26px]">
        {/* the form: photo and name, two drop-downs, prices */}
        <div className="flex flex-col gap-[16.23px]">
          <div className="flex items-start gap-[12.98px]">
            <div className="h-[99px] w-[144px] shrink-0 animate-pulse rounded-[24px] bg-border-subtle" />
            <div className="h-[52px] flex-1 animate-pulse rounded-[14px] bg-border-subtle" />
          </div>
          <div className="grid grid-cols-2 gap-[11px]">
            <div className="h-[48px] animate-pulse rounded-[14px] bg-border-subtle" />
            <div className="h-[48px] animate-pulse rounded-[14px] bg-border-subtle" />
          </div>
          <div className="h-[150px] animate-pulse rounded-[22.72px] bg-border-subtle" />
          <div className="h-[120px] animate-pulse rounded-[22.72px] bg-border-subtle" />
        </div>

        {/* the dark Try it card on desktop */}
        <div className="hidden h-[300px] animate-pulse rounded-[22.72px] bg-border-subtle lg:block" />
      </div>
    </div>
  );
}

export default function EditProductPage() {
  // the id from the address, for example /products/6b1aa7fca49984f73256a50b/edit
  const { productId } = useParams();
  // ask the API for this product
  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useProduct(productId);

  // still waiting for the server: grey boxes in the shape of the form
  if (isLoading) {
    return <EditProductLoading />;
  }

  // the server said no, or there is no product with that id
  if (isError || !product) {
    const message = isError
      ? parseApiError(error).message
      : "This product may have been deleted.";
    // trying again only helps when there was no answer (network) or the server broke
    const status = isAxiosError(error) ? error.response?.status : undefined;
    const canTryAgain =
      isError && (status === undefined || status >= 500 || status === 429);
    return (
      <div className="flex flex-col items-center gap-3 rounded-[24px] border border-border-default px-6 py-12 text-center">
        <p className="text-[16px] font-medium leading-[1.3] text-text-primary">
          {isError ? "We couldn't load this product" : "Product not found"}
        </p>
        <p className="text-[14px] leading-[1.3] text-text-secondary">
          {message}
        </p>
        <div className="mt-1 flex items-center gap-3">
          {canTryAgain && (
            <button
              type="button"
              onClick={() => refetch()}
              className="h-[44px] cursor-pointer rounded-[60px] bg-primary-base px-6 text-[14px] font-semibold text-white"
            >
              Try again
            </button>
          )}
          <Link
            to="/products"
            className="flex h-[44px] items-center rounded-[60px] border border-border-default px-6 text-[14px] font-semibold text-text-primary"
          >
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  return <EditProductForm product={product} />;
}
