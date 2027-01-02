// The Products page. adding the piecs together...
import { useEffect, useState } from "react";
import ProductsHeader from "./components/products-header";
import ProductsTabs from "./components/products-tabs";
import SummaryCards from "./components/summary-cards";
import ProductsFilters from "./components/products-filters";
import ProductsTable from "./components/products-table";
import ProductsPagination from "./components/products-pagination";
import ProductsEmptyState from "./components/products-empty-state";
import ProductsLoading from "./components/products-loading";
import DeleteProductDialog from "./components/delete-product-dialog";
import { parseApiError } from "@/api/api";
import { useDeleteProduct, useProducts } from "@/api/products/productsApi";
import { useLocations, useStockLocations } from "@/api/locations/locationsApi";
import { toast, toastApiError } from "@/lib/toast";
import { useProductStock } from "./use-product-stock";
import type { Product, StockFilter } from "./types";

// how many products we ask the server for on each page
const PAGE_SIZE = 10;

export default function ProductsPage() {
  // what the user typed in the search box
  const [search, setSearch] = useState("");
  // the search word we send to the server, it waits a moment after typing stops
  const [searchWord, setSearchWord] = useState("");
  // is the search bar open on mobile (the page keeps this, so it stays open whichever part of the page shows)
  const [searchOpen, setSearchOpen] = useState(false);
  // which page of products we are on
  const [page, setPage] = useState(1);
  // which button is picked: all products or only low stock
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  // the location the user picked ("all" or a location id), empty until they pick one
  const [pickedLocationId, setPickedLocationId] = useState<string | null>(null);
  // the product the user wants to delete, empty when the popup is closed
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // wait a little after the user stops typing, then search from page 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchWord(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // ask the products API for this page (and this search word, if there is one)
  const { data, isLoading, isError, error, refetch, isPlaceholderData } =
    useProducts({
      search: searchWord || undefined,
      page,
      limit: PAGE_SIZE,
    });

  // the locations and the stock at each one, from the locations API
  const { data: locations = [] } = useStockLocations();
  const { stock, lowLevel } = useProductStock();

  // the default location (the one from onboarding), the table starts on it
  const { data: activeLocations = [] } = useLocations({ isActive: true });
  const defaultLocationId =
    activeLocations.find((location) => location.isDefault)?._id ??
    activeLocations[0]?._id ??
    "all";
  // the picked location, or the default one if nothing is picked yet
  const locationId = pickedLocationId ?? defaultLocationId;

  // sends the delete to the server
  const deleteProduct = useDeleteProduct();

  // every product on this page, with its stock put in
  const allProducts = (data?.products ?? []).map((product) => ({
    ...product,
    stock: stock[product.id] ?? {},
    lowStockLevel: lowLevel[product.id] ?? 0,
  }));
  // how many pages the server has
  const totalPages = data?.pagination.totalPages ?? 1;

  // delete the picked product, then close the popup
  const confirmDelete = () => {
    if (!productToDelete) return;
    deleteProduct.mutate(productToDelete.id, {
      onSuccess: () => {
        toast.success("Product deleted");
        setProductToDelete(null);
        // if that was the last product on this page, go back one page
        if (allProducts.length === 1 && page > 1) setPage(page - 1);
      },
      // show what the server said, the popup stays open to try again
      onError: (err: unknown) => toastApiError(err),
    });
  };

  // only the products that match the picked button
  // (the search is done by the server, and every product stays in the list
  // whichever location is picked, the location only changes the column)
  const products = allProducts.filter((product) => {
    // the stock numbers to look at: every location, or just the picked one
    const quantities =
      locationId === "all"
        ? Object.values(product.stock)
        : [product.stock[locationId] ?? 0];
    // low means some stock, but less than the low level
    const isLow = quantities.some(
      (qty) => qty > 0 && qty < product.lowStockLevel,
    );
    return stockFilter === "all" || isLow;
  });

  // what to tell the user when the search or the filter finds nothing
  const noResultsTitle = searchWord
    ? `No products match "${searchWord}"`
    : stockFilter !== "all"
      ? "No products are running low"
      : "No products found";
  const noResultsMessage = searchWord
    ? "Try a different word, or clear the search."
    : stockFilter !== "all"
      ? "Nothing is below its low-stock level right now."
      : "Try changing the filters.";

  // put the search and the filters back to the start (the location goes back to the default)
  const clearFilters = () => {
    setSearch("");
    setSearchWord("");
    setStockFilter("all");
    setPickedLocationId(null);
    setPage(1);
  };

  // the header is the same everywhere, the mobile search button needs the search from this page
  const header = (
    <ProductsHeader
      search={search}
      onSearchChange={setSearch}
      searchOpen={searchOpen}
      onSearchOpenChange={setSearchOpen}
    />
  );

  // still waiting for the server: grey boxes in the shape of the page
  if (isLoading) {
    return (
      <div className="flex flex-col gap-[15px] lg:gap-[26px]">
        {header}
        <div className="lg:hidden">
          <ProductsTabs />
        </div>
        <ProductsLoading />
      </div>
    );
  }

  // the server gave an error: show the message and a try again button
  if (isError) {
    return (
      <div className="flex flex-col gap-[15px] lg:gap-[26px]">
        {header}
        <div className="lg:hidden">
          <ProductsTabs />
        </div>
        <div className="flex flex-col items-center gap-3 rounded-[24px] border border-border-default px-6 py-12 text-center">
          <p className="text-[16px] font-medium leading-[1.3] text-text-primary">
            We couldn&apos;t load your products
          </p>
          <p className="text-[14px] leading-[1.3] text-text-secondary">
            {parseApiError(error).message}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-1 h-[44px] cursor-pointer rounded-[60px] bg-primary-base px-6 text-[14px] font-semibold text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // no products at all (and nobody is searching): show the header and the empty state
  if (allProducts.length === 0 && searchWord === "") {
    return (
      <div className="flex flex-col gap-[15px] lg:gap-[26px]">
        {header}
        {/* the tabs only show on mobile in the empty design */}
        <div className="lg:hidden">
          <ProductsTabs />
        </div>
        <ProductsEmptyState />
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:gap-[26px]">
      {/* header and tabs: 15px apart on mobile, the tabs only show on mobile */}
      <div className="flex flex-col gap-[15px] lg:gap-[18px]">
        {header}
        <div className="lg:hidden">
          <ProductsTabs />
        </div>
      </div>
      {/* each part has its own space above it on mobile */}
      <div className="mt-[19.73px] lg:mt-0">
        <SummaryCards />
      </div>
      <div className="mt-[29px] lg:mt-0">
        <ProductsFilters
          search={search}
          onSearchChange={setSearch}
          stockFilter={stockFilter}
          onStockFilterChange={setStockFilter}
          locationId={locationId}
          onLocationChange={setPickedLocationId}
        />
      </div>
      {/* the table fades a little while the next page is loading */}
      <div
        className={`mt-4 flex flex-col gap-4 lg:mt-0 ${
          isPlaceholderData ? "opacity-60" : ""
        }`}
      >
        {products.length === 0 ? (
          // nothing matches: the same picture as the empty state, smaller, with its own words
          <ProductsEmptyState
            compact
            title={noResultsTitle}
            message={noResultsMessage}
            buttonLabel={searchWord ? "Clear search" : "Show all products"}
            showAddIcon={false}
            onButtonClick={clearFilters}
          />
        ) : (
          <ProductsTable
            products={products}
            locations={locations}
            locationId={locationId}
            onDelete={setProductToDelete}
          />
        )}
        {/* Previous and Next, they only show when there is more than one page */}
        <ProductsPagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>

      {/* the "are you sure" popup, it shows when a product is picked */}
      <DeleteProductDialog
        open={productToDelete !== null}
        productName={productToDelete?.name ?? ""}
        deleting={deleteProduct.isPending}
        onClose={() => setProductToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
