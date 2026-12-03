// The dark card on the right, it shows the stock before and after the change
import type { StockMode } from "./stock-tabs";
import ringsImage from "../assets/icons/after-save-rings.svg";
import arrowRight from "../assets/icons/arrow-right.svg";
import checkSmall from "../assets/icons/check-small.svg";

type Props = {
  mode: StockMode;
  // how many the product has now, and how many it will have after saving
  before: number;
  after: number;
  // the small text after the big number, e.g. "bundles at Stall 3"
  label: string;
  // the little pill under the numbers, left out when there is nothing to say
  pillTone?: "good" | "warn" | "loss";
  pillText?: string;
  // the text inside the white button
  buttonLabel: string;
  // the page tells us what to do when the button is clicked
  onSave: () => void;
  // grey and not clickable when there is nothing to save
  disabled: boolean;
};

// colours of the pill for each tone
const PILL_STYLES = {
  good: "bg-[#CDE7D8] text-[#12432A]",
  warn: "bg-[#F8F1E8] text-[#8A5A33]",
  loss: "bg-[#F8F1E8] text-[#B42318]",
};

export default function StockSummaryCard({
  mode,
  before,
  after,
  label,
  pillTone,
  pillText,
  buttonLabel,
  onSave,
  disabled,
}: Props) {
  return (
    <aside className="relative hidden w-[364.257px] flex-col gap-[12.984px] overflow-hidden rounded-[22.723px] bg-[#12432A] p-[21.1px] lg:flex">
      {/* the rings picture in the top right corner */}
      <img
        src={ringsImage}
        alt=""
        className="pointer-events-none absolute -right-[113.72px] -top-[113.61px] size-[292.15px] max-w-none"
      />

      <p className="relative text-[12px] font-semibold tracking-[-0.02em] text-[#CDE7D8]">
        After this change
      </p>

      {/* before -> after, then the small label */}
      <div className="relative flex items-center gap-[14px]">
        <div className="flex items-center gap-[14px]">
          <span className="text-[24px] font-bold text-[#E7F3EC]">{before}</span>
          <img src={arrowRight} alt="" className="size-6" />
          <span className="text-[38px] font-bold leading-[49px] text-white">
            {after}
          </span>
        </div>
        <span className="text-[12px] font-medium tracking-[-0.02em] text-[#CDE7D8]">
          {label}
        </span>
      </div>

      {/* the pill, only the "good" one has the check mark */}
      {pillTone && pillText && (
        <div
          className={`relative flex w-fit items-center gap-3 rounded-[12.984px] px-3 py-1.5 ${PILL_STYLES[pillTone]}`}
        >
          {pillTone === "good" && (
            <img src={checkSmall} alt="" className="h-2 w-2.5" />
          )}
          <span className="text-[12px] font-semibold leading-none tracking-[-0.02em]">
            {pillText}
          </span>
        </div>
      )}

      <p className="relative text-[12px] font-medium tracking-[-0.02em] text-[#CDE7D8]">
        Every change is saved in the product&apos;s history with your name and
        the time
      </p>

      {/* the white button, red text on the Damaged tab, greyed out when there is nothing to save */}
      <button
        type="button"
        onClick={onSave}
        disabled={disabled}
        className={`relative flex w-full items-center justify-center gap-1.5 rounded-[16px] bg-white px-[25px] py-4 text-[16px] tracking-[-0.02em] disabled:opacity-50 ${
          mode === "damaged"
            ? "font-semibold text-[#B42318]"
            : "font-medium text-[#1C5E3A]"
        }`}
      >
        {buttonLabel}
      </button>
    </aside>
  );
}
