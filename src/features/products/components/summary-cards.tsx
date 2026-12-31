// The three summary cards above the table.

import ringsImage from "../assets/icons/card-rings.svg";
import ringsMobileImage from "../assets/icons/card-rings-mobile.svg";
import { useLocations } from "@/api/locations/locationsApi";
import { useProducts } from "@/api/products/productsApi";
import { useTransfers } from "@/api/transfers/transfersApi";
import { useProductStock } from "../use-product-stock";

export default function SummaryCards() {
  // the active locations, each with its stock summary
  const { data: locations = [] } = useLocations({ isActive: true });
  // the products (the most the server allows in one go), we need their count and their prices
  const { data: productsData } = useProducts({ page: 1, limit: 100 });
  // every transfer, from the transfers API
  const { data: transfers = [] } = useTransfers();
  // how many of each product are at each location
  const { stock } = useProductStock();

  const products = productsData?.products ?? [];
  const productCount = productsData?.pagination.totalProducts ?? 0;
  const locationCount = locations.length;
  // all the units at all the locations
  const totalUnits = locations.reduce(
    (sum, location) => sum + location.stock.totalUnits,
    0,
  );
  // how many stock rows are low, and the locations they are at
  const lowCount = locations.reduce(
    (sum, location) => sum + location.stock.lowStockCount,
    0,
  );
  const lowLocations = locations
    .filter((location) => location.stock.lowStockCount > 0)
    .map((location) => location.name);

  // the stock value: the units of each product (all locations) times its retail price
  let pricedUnits = 0;
  let stockValueNaira = 0;
  products.forEach((product) => {
    const units = Object.values(stock[product.id] ?? {}).reduce(
      (a, b) => a + b,
      0,
    );
    pricedUnits += units;
    stockValueNaira += units * product.retailPrice;
  });

  // transfers that left their origin and have not arrived yet, and the ones not sent yet
  const inTransit = transfers.filter(
    (transfer) => transfer.status === "in_transit",
  );
  const pending = transfers.filter((transfer) => transfer.status === "pending");
  // the units that are on the move right now
  const movingUnits = inTransit.reduce(
    (sum, transfer) => sum + transfer.totalUnits,
    0,
  );

  // the words on the cards
  const countLine = `${productCount} ${productCount === 1 ? "product" : "products"} · ${locationCount} ${locationCount === 1 ? "location" : "locations"}`;
  // no stock at all is ₦0, if every unit has a price the value shows,
  // if not (still loading, or more products than we can read) it shows a dash
  const stockValue =
    totalUnits === 0
      ? "₦0"
      : pricedUnits === totalUnits
        ? `₦${stockValueNaira.toLocaleString()}`
        : "—";
  const lowTitle = `${lowCount} ${lowCount === 1 ? "item" : "items"}`;
  const lowWhere =
    lowCount === 0
      ? "Nothing running low"
      : lowLocations.length <= 2
        ? `At ${lowLocations.join(" and ")}`
        : `At ${lowLocations.length} locations`;
  const moveTitle = `${movingUnits} ${movingUnits === 1 ? "unit" : "units"}`;
  const moveLine =
    inTransit.length + pending.length === 0
      ? "Nothing on the move"
      : `${inTransit.length} ${inTransit.length === 1 ? "transfer" : "transfers"} in transit · ${pending.length} pending`;

  return (
    <>
      {/* desktop view */}
      <div className="hidden gap-6 lg:grid lg:grid-cols-3">
        {/* Stock value card */}
        <div className="relative flex flex-col gap-[6.201px] overflow-hidden rounded-[24.805px] bg-[#12432a] px-[20.671px] pb-[22.738px] pt-[20.671px]">
          <img
            src={ringsImage}
            alt=""
            className="absolute right-0 top-0 h-[134px] w-[136px] max-w-none"
          />

          <p className="relative text-[16px] font-normal leading-[1.3] tracking-[-0.02em] text-text-secondary-inverse">
            Stock value
          </p>
          <p className="text-h3-bold relative text-text-inverse">
            {stockValue}
          </p>
          <p className="text-b2-medium relative text-text-secondary-inverse">
            {countLine}
          </p>
        </div>

        {/* Running low card */}
        <div className="flex flex-col gap-[6.201px] rounded-[24.805px] bg-[#f8f1e8] px-[20.671px] pb-[22.738px] pt-[20.671px]">
          <p className="text-[16px] font-normal leading-[1.3] tracking-[-0.02em] text-[#6b4426]">
            Running low
          </p>
          <p className="text-h3-bold text-[#101a14]">{lowTitle}</p>
          <p className="text-b2-medium text-[#853700]">{lowWhere}</p>
        </div>

        {/* Stock on the move card, from the real transfers */}
        <div className="flex flex-col gap-[6.201px] rounded-[24.805px] border-[1.034px] border-background-muted p-[19.637px]">
          <p className="text-[16px] font-normal leading-[1.3] tracking-[-0.02em] text-text-secondary">
            Stock on the move
          </p>
          <p className="text-h3-bold text-[#101a14]">{moveTitle}</p>
          <p className="text-b2-medium text-text-secondary">{moveLine}</p>
        </div>
      </div>

      {/* mobile view: two small cards side by side, then one full width */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-[13px] lg:hidden">
        {/* Stock value card */}
        <div className="relative flex flex-col gap-[6px] overflow-hidden rounded-[24px] bg-[#12432a] p-4">
          <img
            src={ringsMobileImage}
            alt=""
            className="absolute right-0 top-0 size-[90px] max-w-none"
          />

          <p className="relative text-[13px] leading-[1.3] text-[#cfe8d9]">
            Stock value
          </p>
          <p className="relative text-[24px] font-bold leading-[1.3] tracking-[-0.6px] text-text-inverse">
            {stockValue}
          </p>
          <p className="relative text-[12px] leading-[1.3] text-[#cfe8d9]">
            {countLine}
          </p>
        </div>

        {/* Running low card */}
        <div className="flex flex-col gap-[6px] rounded-[24px] bg-[#f6ecdf] p-4">
          <p className="text-[13px] leading-[1.3] text-[#6b4426]">
            Running low
          </p>
          <p className="text-[24px] font-bold leading-[1.3] tracking-[-0.6px] text-[#101a14]">
            {lowTitle}
          </p>
          <p className="text-[12px] font-semibold leading-[1.3] text-[#853700]">
            {lowWhere}
          </p>
        </div>

        {/* Stock on the move card, full width, from the real transfers */}
        <div className="col-span-2 flex flex-col gap-[6px] rounded-[24px] border border-border-default p-[15px]">
          <p className="text-[13px] leading-[1.3] text-text-secondary">
            Stock on the move
          </p>
          <p className="text-[24px] font-bold leading-[1.3] tracking-[-0.6px] text-text-primary">
            {moveTitle}
          </p>
          <p className="text-[12px] leading-[1.3] text-text-secondary">
            {moveLine}
          </p>
        </div>
      </div>
    </>
  );
}
