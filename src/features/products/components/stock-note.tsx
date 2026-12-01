// The Note box under the counter, the grey hint changes with the tab
import type { StockMode } from "./stock-tabs";

type Props = {
  mode: StockMode;
  value: string;
  onChange: (value: string) => void;
};

// the grey hint inside the box for each tab
const HINTS: Record<StockMode, string> = {
  new: "e.g. Container from Apapa, supplier: Chika",
  fix: "e.g. Counted with Chinedu at closing time",
  damaged: "e.g. Roof leaked over the weekend",
};

export default function StockNote({ mode, value, onChange }: Props) {
  return (
    <label className="hidden flex-col gap-2 lg:flex">
      {/* the label */}
      <span className="text-[14px] tracking-[-0.02em]">
        <span className="font-semibold text-[#1F2A24]">Note </span>
        <span className="text-[#727E79]">(optional)</span>
      </span>

      {/* the box */}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={HINTS[mode]}
        className="h-[89.6px] w-full resize-none rounded-[22.723px] border-[0.812px] border-[#848E89] px-[19.477px] pb-[58px] pt-3 text-[14px] font-medium leading-[18px] tracking-[-0.02em] text-[#1F2A24] outline-none placeholder:text-[#727E79]"
      />
    </label>
  );
}
