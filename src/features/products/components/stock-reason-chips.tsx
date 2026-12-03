// The "What happened?" chips, only used on the Damaged tab
export type StockReason = "Damaged" | "Stolen" | "Expired" | "Other";

type Props = {
  reason: StockReason;
  onReasonChange: (reason: StockReason) => void;
};

const REASONS: StockReason[] = ["Damaged", "Stolen", "Expired", "Other"];

export default function StockReasonChips({ reason, onReasonChange }: Props) {
  return (
    // full width on mobile, 475 wide on desktop
    <div className="flex w-full flex-col gap-[14.642px] lg:w-[475px] lg:gap-[15px]">
      <span className="text-[13.178px] font-bold leading-[normal] text-black lg:text-[18px] lg:font-semibold lg:leading-normal">
        What happened?
      </span>

      <div className="flex items-start gap-[14.642px] lg:items-stretch lg:gap-[10px]">
        {REASONS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onReasonChange(item)}
            className={`flex items-center justify-center rounded-[14.642px] px-[14.642px] py-[8.785px] text-[11.714px] font-medium leading-[normal] lg:rounded-[20px] lg:px-5 lg:py-3 lg:text-[18px] lg:leading-normal ${
              reason === item
                ? "bg-[#1F2A24] text-white"
                : "border-[0.732px] border-[#D1D1D1] text-[#1F2A24] lg:border"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
