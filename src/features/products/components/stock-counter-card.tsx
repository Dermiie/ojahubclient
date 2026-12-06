// The big card with the minus button, the number and the plus button
import minusIcon from '../assets/icons/minus.svg';
import addIcon from '../assets/icons/add.svg';
import arrowBrown from '../assets/icons/arrow-right-brown.svg';
import type { StockMode } from './stock-tabs';

type Props = {
  mode: StockMode;
  count: number;
  onCountChange: (count: number) => void;
  // how many the product has now at this location
  currentStock: number;
  // how many it will have after saving
  after: number;
  // the money lost on the Damaged tab
  loss: number;
  // bundle, yard or piece
  unit: string;
  locationName: string;
};

export default function StockCounterCard({
  mode,
  count,
  onCountChange,
  currentStock,
  after,
  loss,
  unit,
  locationName,
}: Props) {
  // Bundle becomes Bundles
  const units = unit.charAt(0).toUpperCase() + unit.slice(1) + 's';

  // the words and colours for each tab (Damaged is beige on mobile, pink on desktop)
  const looks = {
    new: {
      box: 'bg-[#F8F1E8]',
      titleColour: 'text-[#6B4426]',
      subColour: 'text-[#853700]',
      title: `${units} arriving`,
      sub: 'From your supplier',
    },
    fix: {
      box: 'bg-[#F8F1E8]',
      titleColour: 'text-[#6B4426]',
      subColour: 'text-[#853700]',
      title: `${units} counted on the shelf`,
      sub: `OjaHub expected ${currentStock}`,
    },
    damaged: {
      box: 'bg-[#F8F1E8] lg:bg-[#FDECEC]',
      titleColour: 'text-[#B42318]',
      subColour: 'text-[#B42318]',
      title: `${units} damaged or lost`,
      sub: `Removed from ${locationName}`,
    },
  };
  const look = looks[mode];

  // the small line: only Fix count shows it on mobile,
  // Damaged keeps its space but hides it (like the design)
  const subOnMobile =
    mode === 'fix'
      ? ''
      : mode === 'damaged'
        ? 'invisible lg:visible'
        : 'hidden lg:block';

  // the words in the white pill, e.g. "55 bundles" or "13 bundles (-2)"
  const afterText = `${after} ${after === 1 ? unit : unit + 's'}`;
  const difference = count - currentStock;
  const pillText =
    mode === 'fix' && difference < 0
      ? `${afterText} (${difference})`
      : afterText;

  return (
    <div
      className={`flex flex-col items-center gap-2 rounded-[24px] px-[18px] py-5 lg:flex-row lg:justify-between lg:gap-0 ${look.box}`}
    >
      {/* the title and the small line, centred on mobile */}
      <div className="flex flex-col items-center gap-[6.201px] text-center lg:w-[353.311px] lg:items-start lg:text-left">
        <span
          className={`text-[16px] font-semibold leading-[1.3] tracking-[-0.02em] ${look.titleColour}`}
        >
          {look.title}
        </span>
        <span
          className={`text-[14px] font-medium leading-[1.3] tracking-[-0.02em] ${look.subColour} ${subOnMobile}`}
        >
          {look.sub}
        </span>
      </div>

      {/* minus, the number and plus */}
      <div className="flex items-center justify-center gap-10 rounded-[17.861px] p-[5.954px]">
        {/* the icons are 26px on mobile and bigger on desktop */}
        <button
          type="button"
          aria-label="Take one away"
          onClick={() => onCountChange(count - 1)}
          className="flex size-[60px] items-center justify-center rounded-[17.861px] bg-white p-[15px] lg:p-[14.885px]"
        >
          <img
            src={minusIcon}
            alt=""
            className="size-[26px] lg:size-[29.769px]"
          />
        </button>

        <span className="text-[56px] font-bold leading-[normal] text-[#4E331C] lg:text-[54px] lg:leading-[65px]">
          {count}
        </span>

        <button
          type="button"
          aria-label="Add one"
          onClick={() => onCountChange(count + 1)}
          className="flex size-[60px] items-center justify-center rounded-[17.861px] bg-primary-base p-[15px] lg:p-[14.885px]"
        >
          <img
            src={addIcon}
            alt=""
            className="size-[26px] lg:size-[29.769px]"
          />
        </button>
      </div>

      {/* the white pill, mobile only */}
      <div className="flex items-center gap-[14px] rounded-[16px] bg-white p-3 lg:hidden">
        <div className="flex items-center gap-[14px]">
          <span className="text-[16px] leading-[normal] text-[#8A5A33]">
            {currentStock}
          </span>
          <img src={arrowBrown} alt="" className="size-5" />
        </div>

        {mode === 'damaged' ? (
          // the bundles in red, then the money lost in grey
          <p className="whitespace-pre text-[0px]">
            <span className="text-[22px] font-semibold leading-[normal] text-[#B42318]">
              {afterText}
            </span>
            <span className="text-[18px] leading-[normal]">{'    '}</span>
            <span className="text-[16px] font-semibold leading-[normal] text-[#727E79]">
              {`. ₦${loss.toLocaleString('en-NG')} lost `}
            </span>
          </p>
        ) : (
          <span
            className={`text-[18px] font-bold leading-[normal] ${
              mode === 'new' ? 'text-primary-base' : 'text-[#8A5A33]'
            }`}
          >
            {pillText}
          </span>
        )}
      </div>
    </div>
  );
}
