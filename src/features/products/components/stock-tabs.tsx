// The three tabs on top of the stock page: New stock, Fix count and Damaged.
// Desktop and mobile each have their own bar, only one shows at a time.
export type StockMode = 'new' | 'fix' | 'damaged';

type Props = {
  mode: StockMode;
  onModeChange: (mode: StockMode) => void;
};

const TABS: { id: StockMode; label: string }[] = [
  { id: 'new', label: 'New stock' },
  { id: 'fix', label: 'Fix count' },
  { id: 'damaged', label: 'Damaged' },
];

// desktop tab widths at the design size, used as shares so the bar also fits smaller windows
const DESKTOP_WIDTHS = [255, 246, 222];

// mobile tab widths from the design, they are different for each picked tab
// (they are used as shares, so the bar still fits other phone widths)
const MOBILE_WIDTHS: Record<StockMode, number[]> = {
  new: [87, 176, 83],
  fix: [120, 113, 113],
  damaged: [87, 176, 83],
};

export default function StockTabs({ mode, onModeChange }: Props) {
  return (
    <>
      {/* desktop bar */}
      <div className="hidden h-[76px] w-full items-center rounded-[34px] bg-[#EEF0EF] p-[6px] lg:flex">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onModeChange(tab.id)}
            style={{ flex: `${DESKTOP_WIDTHS[index]} 1 0%` }}
            className={`flex min-w-0 items-center justify-center rounded-[28px] py-5 text-[16px] font-semibold tracking-[-0.02em] whitespace-nowrap ${
              mode === tab.id ? 'bg-primary-base text-white' : 'text-[#727E79]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* mobile bar */}
      <div className="flex h-[46px] w-full items-center gap-[0.97px] rounded-[20px] bg-[#EEF0EF] px-[5px] lg:hidden">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onModeChange(tab.id)}
            style={{ flex: `${MOBILE_WIDTHS[mode][index]} 1 0%` }}
            className={`flex h-[38px] min-w-0 items-center justify-center rounded-[18px] text-[14px] font-medium leading-[18px] tracking-[-0.02em] whitespace-nowrap ${
              mode === tab.id ? 'bg-primary-base text-white' : 'text-[#727E79]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </>
  );
}
