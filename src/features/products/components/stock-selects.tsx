// The Product and Location boxes at the top of the Add or adjust stock page
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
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

// one choice in a list
type Option = { value: string; label: string };

// the look of the closed box, full width on mobile and half the row on desktop (350 at the Figma width)
const boxStyle =
  "flex w-full items-center gap-3 rounded-[21px] border border-[#848E89] px-3 py-4 text-left";

// the small grey label above the value
const labelStyle =
  "text-[14px] leading-[1.3] tracking-[-0.02em] text-[#727E79]";

// the value under the label, medium on mobile and semibold on desktop
const valueStyle =
  "truncate text-[16px] font-medium leading-[1.3] tracking-normal text-[#1F2A24] lg:font-semibold lg:tracking-[-0.02em]";

// one box with its own list, the list looks like the drop-downs on the Add product page
function PickerBox({
  title,
  placeholder,
  icon,
  value,
  onChange,
  options,
}: {
  // the label above the value, like "Product"
  title: string;
  // the grey words when nothing is picked
  placeholder: string;
  // the photo or icon on the left of the box
  icon: ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
}) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  // the option that is picked right now
  const picked = options.find((option) => option.value === value);

  // while the list is open: close it on a click outside, or on Esc
  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (e: MouseEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const closeOnEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEsc);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEsc);
    };
  }, [open]);

  // pick an option, then close the list
  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <div ref={wrapper} className="relative w-full lg:min-w-0 lg:flex-1">
      {/* the closed box, tap it to open or close the list */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={title}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={boxStyle}
      >
        {icon}
        <div className="flex min-w-0 flex-1 items-center justify-between">
          <div className="flex min-w-0 flex-col gap-[2px]">
            <span className={labelStyle}>{title}</span>
            <span className={valueStyle}>{picked?.label ?? placeholder}</span>
          </div>
          {/* the arrow turns upside down when the list is open */}
          <img
            src={arrowDownIcon}
            alt=""
            className={`size-[18px] shrink-0 ${open ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {/* the list of choices, it scrolls when it is long */}
      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-20 mt-1 max-h-[260px] overflow-y-auto rounded-[12.98px] border-[0.81px] border-border-default bg-background-main py-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        >
          {options.map((option) => {
            const isPicked = option.value === value;

            return (
              <li key={option.value} role="option" aria-selected={isPicked}>
                <button
                  type="button"
                  onClick={() => pick(option.value)}
                  className={`flex w-full items-center justify-between gap-2 px-[12.98px] py-[10px] text-left text-[14px] leading-[1.3] tracking-[-0.02em] hover:bg-background-card ${
                    isPicked
                      ? "font-medium text-[#257349]"
                      : "text-text-primary"
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {/* a small tick on the picked one */}
                  {isPicked && (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <path
                        d="M2.5 7.5l3 3 6-6.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function StockSelects({
  products,
  locations,
  productId,
  onProductChange,
  locationId,
  onLocationChange,
}: Props) {
  // the picked product, so we can show its photo
  const product = products.find((item) => item.id === productId);

  return (
    // one under the other on mobile, side by side on desktop with 34.51px between them
    <div className="flex w-full flex-col gap-5 lg:h-[75px] lg:flex-row lg:items-center lg:gap-[34.51px]">
      {/* product box */}
      <PickerBox
        title="Product"
        placeholder="Choose a product"
        // the photo of the product, or a soft green box with an icon when it has none
        icon={
          product?.image ? (
            <img
              src={product.image}
              alt=""
              className="size-10 shrink-0 rounded-[13px] object-cover"
            />
          ) : (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-primary-subtle">
              <img src={boxIcon} alt="" className="size-5 opacity-70" />
            </div>
          )
        }
        value={productId}
        onChange={onProductChange}
        options={products.map((item) => ({ value: item.id, label: item.name }))}
      />

      {/* location box */}
      <PickerBox
        title="Location"
        placeholder="Choose a location"
        icon={
          <div className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-[#E7F3EC] p-[10px]">
            <img src={locationIcon} alt="" className="size-5" />
          </div>
        }
        value={locationId}
        onChange={onLocationChange}
        options={locations.map((item) => ({
          value: item.id,
          label: item.name,
        }))}
      />
    </div>
  );
}
