// The Product and Location boxes at the top of the Add or adjust stock page
import arrowDownIcon from "../assets/icons/arrow-down.svg";
import locationIcon from "../assets/icons/location-shop.svg";
import boxIcon from "../assets/icons/box.svg";
import type { Product, StockLocation } from "../types";

type Props = {
  // the products and the locations to pick from, both come from the server
  products: Product[];
  locations: StockLocation[];
  productId: string;
  onProductChange: (id: string) => void;
  locationId: string;
  onLocationChange: (id: string) => void;
};

// the look every box shares, full width on mobile and half the row on desktop (350 at the Figma width)
const boxStyle =
  "relative flex w-full items-center gap-3 rounded-[21px] border border-[#848E89] px-3 py-4 lg:min-w-0 lg:flex-1";

// the small grey label above the value
const labelStyle =
  "text-[14px] leading-[1.3] tracking-[-0.02em] text-[#727E79]";

// the value under the label, medium on mobile and semibold on desktop
const valueStyle =
  "truncate text-[16px] font-medium leading-[1.3] tracking-normal text-[#1F2A24] lg:font-semibold lg:tracking-[-0.02em]";

export default function StockSelects({
  products,
  locations,
  productId,
  onProductChange,
  locationId,
  onLocationChange,
}: Props) {
  // the picked product and location, so we can show their names
  const product = products.find((item) => item.id === productId);
  const location = locations.find((item) => item.id === locationId);

  return (
    // one under the other on mobile, side by side on desktop with 34.51px between them
    <div className="flex w-full flex-col gap-5 lg:h-[75px] lg:flex-row lg:items-center lg:gap-[34.51px]">
      {/* product box */}
      <label className={boxStyle}>
        {/* the photo of the product, or a soft green box with an icon when it has none */}
        {product?.image ? (
          <img
            src={product.image}
            alt=""
            className="size-10 shrink-0 rounded-[13px] object-cover"
          />
        ) : (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-primary-subtle">
            <img src={boxIcon} alt="" className="size-5 opacity-70" />
          </div>
        )}
        <div className="flex min-w-0 flex-1 items-center justify-between">
          <div className="flex min-w-0 flex-col gap-[2px]">
            <span className={labelStyle}>Product</span>
            <span className={valueStyle}>
              {product?.name ?? "Choose a product"}
            </span>
          </div>
          <img src={arrowDownIcon} alt="" className="size-[18px] shrink-0" />
        </div>
        {/* the real list sits on top of the box, you can't see it */}
        <select
          value={productId}
          onChange={(e) => onProductChange(e.target.value)}
          aria-label="Product"
          className="absolute inset-0 cursor-pointer opacity-0"
        >
          {products.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>

      {/* location box */}
      <label className={boxStyle}>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-[#E7F3EC] p-[10px]">
          <img src={locationIcon} alt="" className="size-5" />
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-between">
          <div className="flex min-w-0 flex-col gap-[2px]">
            <span className={labelStyle}>Location</span>
            <span className={valueStyle}>
              {location?.name ?? "Choose a location"}
            </span>
          </div>
          <img src={arrowDownIcon} alt="" className="size-[18px] shrink-0" />
        </div>
        <select
          value={locationId}
          onChange={(e) => onLocationChange(e.target.value)}
          aria-label="Location"
          className="absolute inset-0 cursor-pointer opacity-0"
        >
          {locations.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
