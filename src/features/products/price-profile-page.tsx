// The Price profile page: a banner and the table of customer profiles, for one product.
import { Link, useParams } from "react-router";
import { parseApiError } from "@/api/api";
import { useProduct } from "@/api/products/productsApi";
import { usePriceProfiles } from "@/api/products/priceProfilesApi";
import type { PriceProfile } from "@/api/products/priceProfilesApi";
import AddProductHeader from "./components/add-product-header";
import PriceProfileBanner from "./components/price-profile-banner";
import PriceProfileTable from "./components/price-profile-table";
import PriceProfileCards from "./components/price-profile-cards";
import { usePriceProfileEditor } from "./use-price-profile-editor";
import type { Product } from "./types";

// the page itself, it starts once the product and the profiles are loaded
function PriceProfileContent({
  product,
  profiles,
}: {
  product: Product;
  profiles: PriceProfile[];
}) {
  // the numbers and Save are kept here, the table and the cards both use them
  const editor = usePriceProfileEditor(product, profiles);

  return (
    <div className="flex flex-col gap-[31px] px-1 pb-10 sm:px-0 lg:gap-[42px] lg:pb-0">
      {/* the back button goes to the products list, mobile says "Price profiles" */}
      <AddProductHeader
        label="Stock"
        title="Price profile"
        mobileTitle="Price profiles"
        backTo="back"
      />

      <div className="flex flex-col gap-[17.854px]">
        <PriceProfileBanner />

        {/* a message from the page, only when something needs fixing */}
        {editor.error && (
          <p className="text-[14px] leading-[1.3] text-[#B42318]">
            {editor.error}
          </p>
        )}

        <PriceProfileTable editor={editor} productName={product.name} />
        <PriceProfileCards editor={editor} productName={product.name} />
      </div>
    </div>
  );
}

export default function PriceProfilePage() {
  // the product id from the address, like /products/6b1aa7.../price-profile
  const { productId } = useParams();
  const { data: product, isLoading, isError, error } = useProduct(productId);
  const profilesQuery = usePriceProfiles();

  // still waiting for the server
  if (isLoading || profilesQuery.isLoading) {
    return <p className="text-[14px] text-text-secondary">Loading prices...</p>;
  }

  // the server said no, or there is no product with that id
  if (isError || !product) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-[14px] text-text-secondary">
          {isError ? parseApiError(error).message : "Product not found."}
        </p>
        <Link to="/products" className="text-primary-base">
          Back to products
        </Link>
      </div>
    );
  }

  // the profiles did not load
  if (profilesQuery.isError || !profilesQuery.data) {
    return (
      <p className="text-[14px] text-text-secondary">
        {profilesQuery.isError
          ? parseApiError(profilesQuery.error).message
          : "The price profiles did not load."}
      </p>
    );
  }

  return (
    <PriceProfileContent product={product} profiles={profilesQuery.data} />
  );
}
