// The Products page. adding the piecs together...
import { useState } from "react";
import ProductsHeader from "./components/products-header";
import ProductsTabs from "./components/products-tabs";
import SummaryCards from "./components/summary-cards";
import ProductsFilters from "./components/products-filters";
import ProductsTable from "./components/products-table";
import ProductsEmptyState from "./components/products-empty-state";
import { parseApiError } from "@/api/api";
import { useProducts } from "./productsApi";
import type { StockFilter } from "./types";

// set this to true to see the empty state, remove it when the backend is connected
const SHOW_EMPTY = false;

export default function ProductsPage() {
  // what the user typed in the search box
  const [search, setSearch] = useState("");
  // which button is picked: all products or only low stock
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  // which location is picked ("all" or a location id)
  const [locationId, setLocationId] = useState("all");
  // ask the products API (fake products while USE_MOCK is true)
  const { data, isLoading, isError, error, refetch } = useProducts();
  // every product we have (none, when we are testing the empty state)
  const allProducts = SHOW_EMPTY ? [] : (data?.products ?? []);
  // only the products that match the search, the picked button and the location
  const products = allProducts.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());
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
    return matchesSearch && matchesLocation && (stockFilter === "all" || isLow);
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

  // no products at all: show the header and the empty state
  if (allProducts.length === 0) {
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
      {/* header and tabs: 15px apart on mobile */}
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
      <div className="mt-4 lg:mt-0">
        <ProductsTable products={products} />
      </div>
    </div>
  );
}
