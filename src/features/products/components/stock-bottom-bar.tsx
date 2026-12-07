// The fixed bar at the bottom of the screen on mobile with the main button
import type { StockMode } from './stock-tabs';

type Props = {
  mode: StockMode;
  // the text inside the button, e.g. "Add 40 bundles"
  label: string;
  // the page tells us what to do when the button is clicked
  onSave: () => void;
  // grey and not clickable when there is nothing to save
  disabled: boolean;
};

export default function StockBottomBar({
  mode,
  label,
  onSave,
  disabled,
}: Props) {
  return (
    // fixed to the bottom, hidden on desktop. md:left-[18%] keeps it off the sidebar
    <div
      data-bottom-bar
      className="fixed bottom-0 left-0 right-0 z-30 flex flex-col border-t border-[#EEF0EF] bg-white px-[18px] pb-[26px] pt-[14px] md:left-[18%] lg:hidden"
    >
      <button
        type="button"
        onClick={onSave}
        disabled={disabled}
        className={`flex w-full items-center justify-center gap-3 rounded-[60px] px-[10px] py-[14px] text-[14px] font-semibold leading-[normal] tracking-[-0.02em] text-white disabled:opacity-50 ${
          mode === 'damaged' ? 'bg-[#B42318]' : 'bg-primary-base'
        }`}
      >
        {label}
      </button>
    </div>
  );
}
