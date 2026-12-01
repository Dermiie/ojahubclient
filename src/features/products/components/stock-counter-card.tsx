// The big card with the minus button, the number and the plus button
import minusIcon from "../assets/icons/minus.svg";
import addIcon from "../assets/icons/add.svg";
import type { StockMode } from "./stock-tabs";

type Props = {
  mode: StockMode;
  count: number;
  onCountChange: (count: number) => void;
  // how many the product has now at this location
  currentStock: number;
  // bundle, yard or piece
  unit: string;
  locationName: string;
};

export default function StockCounterCard({
  mode,
  count,
  onCountChange,
  currentStock,
  unit,
  locationName,
}: Props) {
  // Bundle becomes Bundles
  const units = unit.charAt(0).toUpperCase() + unit.slice(1) + "s";

  // the words and colours for each tab
  const looks = {
    new: {
      box: "bg-[#F8F1E8]",
      titleColour: "text-[#6B4426]",
      subColour: "text-[#853700]",
      title: `${units} arriving`,
      sub: "From your supplier",
    },
    fix: {
      box: "bg-[#F8F1E8]",
      titleColour: "text-[#6B4426]",
      subColour: "text-[#853700]",
      title: `${units} counted on the shelf`,
      sub: `OjaHub expected ${currentStock}`,
    },
    damaged: {
      box: "bg-[#FDECEC]",
      titleColour: "text-[#B42318]",
      subColour: "text-[#B42318]",
      title: `${units} damaged or lost`,
      sub: `Removed from ${locationName}`,
    },
  };
  const look = looks[mode];

  return (
    <div
      className={`hidden items-center justify-between rounded-[24px] px-[18px] py-5 lg:flex ${look.box}`}
    >
      {/* the title and the small line */}
      <div className="flex w-[353.311px] flex-col gap-[6.201px]">
        <span
          className={`text-[16px] font-semibold tracking-[-0.02em] ${look.titleColour}`}
        >
          {look.title}
        </span>
        <span
          className={`text-[14px] font-medium tracking-[-0.02em] ${look.subColour}`}
        >
          {look.sub}
        </span>
      </div>

      {/* minus, the number and plus */}
      <div className="flex items-center justify-center gap-10 rounded-[17.861px] p-[5.954px]">
        <button
          type="button"
          aria-label="Take one away"
          onClick={() => onCountChange(count - 1)}
          className="flex size-[60px] items-center justify-center rounded-[17.861px] bg-white p-[14.885px]"
        >
          <img src={minusIcon} alt="" className="size-[29.769px]" />
        </button>

        <span className="text-[54px] font-bold leading-[65px] text-[#4E331C]">
          {count}
        </span>

        <button
          type="button"
          aria-label="Add one"
          onClick={() => onCountChange(count + 1)}
          className="flex size-[60px] items-center justify-center rounded-[17.861px] bg-[#2E8B57] p-[14.885px]"
        >
          <img src={addIcon} alt="" className="size-[29.769px]" />
        </button>
      </div>
    </div>
  );
}
