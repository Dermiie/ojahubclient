// The three tabs at the top of the Add or adjust stock page
// which kind of change the user is making
export type StockMode = "new" | "fix" | "damaged";

type Props = {
  mode: StockMode;
  onModeChange: (mode: StockMode) => void;
};

// the look every tab shares, the picked one is green
const tabStyle =
  "flex items-center justify-center rounded-[28px] py-5 text-[16px] font-semibold tracking-[-0.02em] whitespace-nowrap";

export default function StockTabs({ mode, onModeChange }: Props) {
  // gives the colours for a tab: green when picked, grey when not
  const colours = (tab: StockMode) =>
    mode === tab ? "bg-[#2E8B57] text-white" : "text-[#727E79]";

  return (
    <div className="hidden h-[76px] w-full items-center justify-between rounded-[34px] bg-[#EEF0EF] p-[6px] lg:flex">
      <button
        type="button"
        onClick={() => onModeChange("new")}
        className={`${tabStyle} shrink-0 px-[89px] ${colours("new")}`}
      >
        New stock
      </button>
      <button
        type="button"
        onClick={() => onModeChange("fix")}
        className={`${tabStyle} shrink-0 px-[89px] ${colours("fix")}`}
      >
        Fix count
      </button>
      <button
        type="button"
        onClick={() => onModeChange("damaged")}
        className={`${tabStyle} min-w-px flex-1 px-[85px] ${colours("damaged")}`}
      >
        Damaged
      </button>
    </div>
  );
}
