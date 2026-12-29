// The Product details page. adding the piecs together...
import { Link, useParams } from "react-router";
import { isAxiosError } from "axios";
import ProductDetailsHeader from "./components/product-details-header";
import ProductDetailsLoading from "./components/product-details-loading";
import ProductPhotoCard from "./components/product-photo-card";
import ProductPricesCard from "./components/product-prices-card";
import ProductStockCard from "./components/product-stock-card";
import ProductSoldChart from "./components/product-sold-chart";
import ProductBottomBar from "./components/product-bottom-bar";
import { parseApiError } from "@/api/api";
import { useProduct } from "@/api/products/productsApi";
import { useProductStock } from "./use-product-stock";

export default function ProductDetailsPage() {
  // the id from the link, like /products/1
  const { productId } = useParams();
  // ask the API for the product that has this id
  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useProduct(productId);
  // the stock of every product at every location
  const { stock, lowLevel } = useProductStock();

  // still waiting for the server: grey boxes in the shape of the page
  if (isLoading) {
    return <ProductDetailsLoading />;
  }

  // the server said no (the message is shown), or there is no product with that id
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

  // the product with its real stock put in
  const fullProduct = {
    ...product,
    stock: stock[product.id] ?? {},
    lowStockLevel: lowLevel[product.id] ?? 0,
  };

  return (
    <div className="flex flex-col pb-[89px] lg:gap-[42px] lg:pb-0">
      <ProductDetailsHeader product={fullProduct} />

      {/* two equal columns, one on top of the other on mobile */}
      <div className="grid grid-cols-1 gap-[16.23px] px-[2px] sm:px-0 lg:grid-cols-2">
        {/* left column */}
        <div className="flex flex-col gap-[16.23px]">
          <ProductPhotoCard product={fullProduct} />
          <ProductPricesCard product={fullProduct} />
        </div>

        {/* right column */}
        <div className="flex flex-col gap-[16.23px]">
          <ProductStockCard product={fullProduct} />
          <ProductSoldChart product={fullProduct} />
        </div>
      </div>
      <ProductBottomBar />
    </div>
  );
}
