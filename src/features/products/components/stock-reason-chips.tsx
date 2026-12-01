// The "What happened?" chips, only used on the Damaged tab
export type StockReason = "Damaged" | "Stolen" | "Expired" | "Other";

type Props = {
  reason: StockReason;
  onReasonChange: (reason: StockReason) => void;
};

const REASONS: StockReason[] = ["Damaged", "Stolen", "Expired", "Other"];

export default function StockReasonChips({ reason, onReasonChange }: Props) {
  return (
    <div className="hidden w-[475px] flex-col gap-[15px] lg:flex">
      <span className="text-[18px] font-semibold text-black">
        What happened?
      </span>

      <div className="flex gap-[10px]">
        {REASONS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onReasonChange(item)}
            className={`flex items-center justify-center rounded-[20px] px-5 py-3 text-[18px] font-medium ${
              reason === item
                ? "bg-[#1F2A24] text-white"
                : "border border-[#D1D1D1] text-[#1F2A24]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}