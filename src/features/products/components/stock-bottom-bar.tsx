// The fixed bar at the bottom of the screen on mobile with the main button
import type { StockMode } from "./stock-tabs";

type Props = {
  mode: StockMode;
  // the text inside the button, e.g. "Add 40 bundles"
  label: string;
};

export default function StockBottomBar({ mode, label }: Props) {
  return (
    // fixed to the bottom, hidden on desktop. md:left-[18%] keeps it off the sidebar
    <div className="fixed bottom-0 left-0 right-0 z-30 flex flex-col border-t border-[#EEF0EF] bg-white px-[18px] pb-[26px] pt-[14px] md:left-[18%] lg:hidden">
      <button
        type="button"
        className={`flex w-full items-center justify-center gap-3 rounded-[60px] px-[10px] py-[14px] text-[14px] font-semibold leading-[normal] tracking-[-0.02em] text-white ${
          mode === "damaged" ? "bg-[#B42318]" : "bg-[#2E8B57]"
        }`}
      >
        {label}
      </button>
    </div>
  );
}
