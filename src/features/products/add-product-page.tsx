// The Add product page. The pieces get added one by one.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { nairaToKobo } from "@/lib/money";
import { toast, toastApiError } from "@/lib/toast";
import {
  useCreateProduct,
  useUploadProductImage,
} from "@/api/products/productsApi";
import type { NewProductInput } from "@/api/products/productsApi";
import { usePriceProfiles } from "@/api/products/priceProfilesApi";
import type { PriceProfile } from "@/api/products/priceProfilesApi";
import AddProductHeader from "./components/add-product-header";
import AddProductDetails from "./components/add-product-details";
import AddProductPrices from "./components/add-product-prices";
import type { Prices } from "./components/add-product-prices";
import AddProductPriceBreaks from "./components/add-product-price-breaks";
import type { PriceBreak } from "./components/add-product-price-breaks";
import type { NewPriceBreak } from "./components/add-price-break-dialog";
import AddProductOpeningStock from "./components/add-product-opening-stock";
import AddProductPreview from "./components/add-product-preview";
import AddProductBottomBar from "./components/add-product-bottom-bar";

// the prices when the form is empty
const EMPTY_PRICES: Prices = { retail: "", semiWholesale: "", bulk: "" };

// the error message for each box that has a problem, empty means no problem
type Errors = { name?: string; category?: string; retail?: string };

// the photo types the server accepts, and the biggest size (5MB)
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

// where each customer type starts buying at, the design has no box for it yet
// (the owner can change them on the Price profile page)
const SEMI_MINIMUM = 12;
const BULK_MINIMUM = 20;

// one price as we send it, the money in kobo
type Tier = { id: string; minimum: number; priceKobo: number };

export default function AddProductPage() {
  const navigate = useNavigate();

  // sends the new product and then its photo to the server
  const createProduct = useCreateProduct();
  const uploadImage = useUploadProductImage();
  // true while the product or its photo is being sent, the save buttons use this
  const saving = createProduct.isPending || uploadImage.isPending;
  // the price profiles from the server, we need their ids to send the prices
  // we also know if they are still loading or if the request failed
  const {
    data: profiles,
    isLoading: profilesLoading,
    isError: profilesFailed,
    refetch: refetchProfiles,
  } = usePriceProfiles();
  // a message at the top of the page, empty when all is fine
  const [saveError, setSaveError] = useState("");
  // the id of a product that is saved but its photo failed, so we never save it twice
  const [savedId, setSavedId] = useState<string | null>(null);

  // the page remembers what the user types, so Save can collect it later
  const [name, setName] = useState("");
  const [soldBy, setSoldBy] = useState("bundle");
  const [category, setCategory] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [prices, setPrices] = useState<Prices>(EMPTY_PRICES);
  // the price breaks the user has added
  const [priceBreaks, setPriceBreaks] = useState<PriceBreak[]>([]);
  // how many the user has put in for each location, the key is the location id
  const [stock, setStock] = useState<Record<string, number>>({});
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
      [id]: Math.max(0, (current[id] ?? 0) + amount),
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
    setStock({});
    setErrors({});
    setSaveError("");
    setSavedId(null);
  };

  // check the form and get the product ready, returns null if it is not ready
  const collectProduct = (): NewProductInput | null => {
    setSaveError("");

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
      return null;
    }

    // check the photo now, so we never save a product and then fail on its photo
    if (
      photo &&
      (!PHOTO_TYPES.includes(photo.type) || photo.size > MAX_PHOTO_SIZE)
    ) {
      setSaveError("The photo must be a JPG, PNG or WEBP, and under 5MB.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return null;
    }

    // the Retail profile from the server, we need its id to send the price
    const retailProfile = profiles?.find(
      (profile: PriceProfile) => profile.code === "retail",
    );
    if (!retailProfile) {
      if (profilesLoading) {
        // the request is still on its way, so waiting a little is enough
        setSaveError(
          "Still loading your price profiles. Please wait a moment and press Save again.",
        );
      } else if (profilesFailed) {
        // the request failed, so we try it again for the next Save
        setSaveError(
          "We couldn't load your price profiles. Check your connection and press Save again.",
        );
        refetchProfiles();
      } else {
        // it loaded, but there is no Retail profile in it
        setSaveError("The Retail price profile was not found on the server.");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return null;
    }

    // the opening stock: only the locations where the user put in more than 0
    const openingStock = Object.entries(stock)
      .filter(([, quantity]) => quantity > 0)
      .map(([locationId, quantity]) => ({ locationId, quantity }));

    // a typed price in kobo, an empty box means "Same as retail"
    const retailKobo = nairaToKobo(Number(prices.retail));
    const priceOf = (typed: string) =>
      Number(typed) > 0 ? nairaToKobo(Number(typed)) : retailKobo;

    // the prices, lowest minimum first: Retail from 1, then Semi-wholesale, then Bulk importer
    const tiers: Tier[] = [
      { id: retailProfile._id, minimum: 1, priceKobo: retailKobo },
    ];
    const semiProfile = profiles?.find(
      (profile: PriceProfile) => profile.code === "semi_wholesale",
    );
    if (semiProfile) {
      tiers.push({
        id: semiProfile._id,
        minimum: SEMI_MINIMUM,
        priceKobo: priceOf(prices.semiWholesale),
      });
    }
    const bulkProfile = profiles?.find(
      (profile: PriceProfile) => profile.code === "bulk_importer",
    );
    if (bulkProfile) {
      tiers.push({
        id: bulkProfile._id,
        minimum: BULK_MINIMUM,
        priceKobo: priceOf(prices.bulk),
      });
    }

    // TODO: price breaks
    return {
      name: name.trim(),
      unit: soldBy,
      category,
      // each price runs up to the next minimum, the last one has no top
      prices: tiers.map((tier, index) => ({
        priceProfileId: tier.id,
        minQuantity: tier.minimum,
        maxQuantity:
          index < tiers.length - 1 ? tiers[index + 1].minimum - 1 : null,
        priceKobo: tier.priceKobo,
      })),
      // the server saves the product and its stock together, or neither
      openingStock: openingStock.length > 0 ? openingStock : undefined,
    };
  };

  // send the photo of a saved product, then run what comes next
  const addPhoto = async (productId: string, onDone: () => void) => {
    if (photo) {
      try {
        await uploadImage.mutateAsync({ productId, file: photo });
      } catch (error) {
        // the product is saved, remember it so the next Save only retries the photo
        setSavedId(productId);
        toastApiError(
          error,
          "The product was saved, but its photo did not upload",
        );
        setSaveError(
          "The product is saved. Press Save again to try the photo again.",
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    }
    setSavedId(null);
    toast.success("Product saved");
    onDone();
  };

  // check the form, send the product to the server, then run what comes next
  const sendProduct = (onDone: () => void) => {
    // do nothing if it is already saving, so a double click cannot save twice
    if (saving) return;

    // the product is already saved, only its photo is left
    if (savedId) {
      addPhoto(savedId, onDone);
      return;
    }

    const product = collectProduct();
    if (!product) return;

    createProduct.mutate(product, {
      onSuccess: (saved) => addPhoto(saved.id, onDone),
      // show what the server said, as a toast
      onError: (error: unknown) => toastApiError(error),
    });
  };

  // save, then go back to the products list
  const saveProduct = () => sendProduct(() => navigate("/products"));

  // save, then clear the form for the next product
  const saveAndAddAnother = () => sendProduct(resetForm);

  return (
    <div className="flex flex-col gap-[31px] px-1 pb-10 sm:px-0 lg:gap-[42px] lg:pb-0">
      <AddProductHeader />

      {/* a message from the page, only when something needs fixing */}
      {saveError && (
        <p className="text-[14px] leading-[1.3] text-[#B42318]">{saveError}</p>
      )}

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
          saving={saving}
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
        saving={saving}
        onSave={saveProduct}
        onSaveAndAddAnother={saveAndAddAnother}
      />
    </div>
  );
}
