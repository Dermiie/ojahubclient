// The Products page. adding the piecs together...
import { useEffect, useState } from "react";
import ProductsHeader from "./components/products-header";
import ProductsTabs from "./components/products-tabs";
import SummaryCards from "./components/summary-cards";
import ProductsFilters from "./components/products-filters";
import ProductsTable from "./components/products-table";
import ProductsPagination from "./components/products-pagination";
import ProductsEmptyState from "./components/products-empty-state";
import DeleteProductDialog from "./components/delete-product-dialog";
import { parseApiError } from "@/api/api";
import { useDeleteProduct, useProducts } from "@/api/products/productsApi";
import { useStockLocations } from "@/api/locations/locationsApi";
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
  // which page of products we are on
  const [page, setPage] = useState(1);
  // which button is picked: all products or only low stock
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  // which location is picked ("all" or a location id)
  const [locationId, setLocationId] = useState("all");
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

  // only the products that match the picked button and the location
  // (the search is done by the server now)
  const products = allProducts.filter((product) => {
    // the stock numbers to look at: every location, or just the picked one
    const quantities =
      locationId === "all"
        ? Object.values(product.stock)
        : [product.stock[locationId] ?? 0];
    // all locations: show every product. one location: it must have stock there
    const matchesLocation =
      locationId === "all" || quantities.some((qty) => qty > 0);
    // low means some stock, but less than the low level
    const isLow = quantities.some(
      (qty) => qty > 0 && qty < product.lowStockLevel,
    );
    return matchesLocation && (stockFilter === "all" || isLow);
  });

  // still waiting for the server
  if (isLoading) {
    return (
      <div className="flex flex-col gap-[15px] lg:gap-[26px]">
        <ProductsHeader />
        <p className="text-sm text-gray-500">Loading products...</p>
      </div>
    );
  }

  // the server gave an error: show the message and a try again button
  if (isError) {
    return (
      <div className="flex flex-col gap-[15px] lg:gap-[26px]">
        <ProductsHeader />
        <p className="text-sm text-red-600">{parseApiError(error).message}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="w-fit cursor-pointer text-sm underline"
        >
          Try again
        </button>
      </div>
    );
  }

  // no products at all (and nobody is searching): show the header and the empty state
  if (allProducts.length === 0 && searchWord === "") {
    return (
      <div className="flex flex-col gap-[15px] lg:gap-[26px]">
        <ProductsHeader />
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
        <ProductsHeader />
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
          onLocationChange={setLocationId}
        />
      </div>
      {/* the table fades a little while the next page is loading */}
      <div
        className={`mt-4 flex flex-col gap-4 lg:mt-0 ${
          isPlaceholderData ? "opacity-60" : ""
        }`}
      >
        {products.length === 0 ? (
          <p className="text-sm text-gray-500">No products found.</p>
        ) : (
          <ProductsTable
            products={products}
            locations={locations}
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
