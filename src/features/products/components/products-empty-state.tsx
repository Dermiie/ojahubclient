// Shown on the Products page when there are no products yet, or when a search finds nothing
import { useNavigate } from "react-router";
import emptyIllustration from "../assets/icons/empty-products.svg";
import addIcon from "../assets/icons/add.svg";
import { Button } from "@/components/ui/button";

// all of these are optional, with nothing given it shows the "No products yet" design
type Props = {
  // the big line
  title?: string;
  // the grey line under it
  message?: string;
  // the words on the button, the same on desktop and mobile
  buttonLabel?: string;
  // what the button does, by default it opens the Add product form
  onButtonClick?: () => void;
  // the plus icon on the button
  showAddIcon?: boolean;
  // a smaller version, for when a search finds nothing
  compact?: boolean;
};

export default function ProductsEmptyState({
  title = "No products yet",
  message = "Add what you sell, with your retail and wholesale prices. Each product takes about a minute.",
  buttonLabel,
  onButtonClick,
  showAddIcon = true,
  compact = false,
}: Props) {
  // lets the button take the user to another page
  const navigate = useNavigate();
  const handleClick = onButtonClick ?? (() => navigate("/products/new"));

  return (
    <>
      {/* desktop view: a dashed card with the picture, the message and the button */}
      <div
        className={`hidden flex-col items-center rounded-[28px] border border-dashed border-[#C9CFCC] lg:flex ${
          compact ? "px-6 py-8" : "px-8 py-14"
        }`}
      >
        {/* the picture */}
        <img
          src={emptyIllustration}
          alt=""
          className={compact ? "h-[110px] w-[147px]" : "h-[187px] w-[250px]"}
        />

        {/* the title */}
        <div className={compact ? "pt-[12px]" : "pt-[21px]"}>
          <h2
            className={`text-center font-bold tracking-[-0.6px] text-[#101A14] ${
              compact
                ? "text-[20px] leading-[26px]"
                : "text-[26px] leading-[31.2px]"
            }`}
          >
            {title}
          </h2>
        </div>

        {/* the grey line under the title */}
        <div
          className={`max-w-[480px] px-[5.11px] ${compact ? "pt-[6px]" : "pt-[8.9px]"}`}
        >
          <p
            className={`text-center text-[#4A5650] ${
              compact
                ? "text-[14px] leading-[20px]"
                : "text-[16px] leading-[24.8px]"
            }`}
          >
            {message}
          </p>
        </div>

        {/* the button */}
        <div className={compact ? "pt-[16px]" : "pt-[22px]"}>
          <Button
            onClick={handleClick}
            className={`gap-1.5 whitespace-nowrap rounded-full px-3 tracking-[-0.02em] ${
              compact ? "h-[40px] text-[14px]" : "h-[46px] text-[16px]"
            }`}
          >
            {showAddIcon && <img src={addIcon} alt="" className="size-5" />}
            {buttonLabel ?? "Add product"}
          </Button>
        </div>
      </div>

      {/* mobile view: no card, a smaller picture and text, and the button says Add products */}
      <div
        className={`flex flex-col items-center px-1 pb-3 lg:hidden ${
          compact ? "pt-4" : "pt-7"
        }`}
      >
        {/* the picture */}
        <img
          src={emptyIllustration}
          alt=""
          className={compact ? "h-[100px] w-[133px]" : "h-[150px] w-[200px]"}
        />

        {/* the title */}
        <div className={compact ? "pt-[10px]" : "pt-[15px]"}>
          <h2
            className={`text-center font-bold tracking-[-0.6px] text-[#101A14] ${
              compact
                ? "text-[18px] leading-[22px]"
                : "text-[22px] leading-[26.4px]"
            }`}
          >
            {title}
          </h2>
        </div>

        {/* the grey line under the title */}
        <div
          className={`px-[6px] ${compact ? "pt-[6px]" : "pt-[9.13px]"}`}
        >
          <p
            className={`text-center text-[#4A5650] ${
              compact
                ? "text-[14px] leading-[20px]"
                : "text-[15px] leading-[23.25px]"
            }`}
          >
            {message}
          </p>
        </div>

        {/* the button */}
        <div className={compact ? "pt-[16px]" : "pt-[22px]"}>
          <Button
            onClick={handleClick}
            className={`gap-1.5 whitespace-nowrap rounded-full px-3 tracking-[-0.02em] ${
              compact ? "h-[40px] text-[14px]" : "h-[46px] text-[16px]"
            }`}
          >
            {showAddIcon && <img src={addIcon} alt="" className="size-5" />}
            {buttonLabel ?? "Add products"}
          </Button>
        </div>
      </div>
    </>
  );
}