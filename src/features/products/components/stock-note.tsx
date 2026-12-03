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
    <label className="flex flex-col gap-2">
      {/* the label, "Note" is medium on mobile and semibold on desktop */}
      <span className="text-[14px] leading-[normal] tracking-[-0.02em] lg:leading-normal">
        <span className="font-medium text-[#1F2A24] lg:font-semibold">
          Note{" "}
        </span>
        <span className="text-[#727E79]">(optional)</span>
      </span>

      {/* the box */}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={HINTS[mode]}
        className="h-[74.4px] w-full resize-none rounded-[18px] border-[0.812px] border-[#848E89] px-5 pb-10 pt-3 text-[16px] font-normal leading-[normal] text-[#1F2A24] outline-none placeholder:text-[#727E79] lg:h-[89.6px] lg:rounded-[22.723px] lg:px-[19.477px] lg:pb-[58px] lg:text-[14px] lg:font-medium lg:leading-[18px] lg:tracking-[-0.02em]"
      />
    </label>
  );
}
