// What shows while a product's details are loading: grey boxes in the shape of the page.

// one soft grey bar that pulses
const BAR = "animate-pulse rounded-full bg-border-subtle";
// one soft grey card that pulses
const CARD = "animate-pulse rounded-[22.72px] bg-border-subtle";

export default function ProductDetailsLoading() {
  return (
    <>
      {/* desktop view: the header, then two columns of cards */}
      <div className="hidden flex-col gap-[42px] lg:flex">
        {/* back button, name and the two buttons */}
        <div className="flex min-h-[68px] items-center justify-between">
          <div className="flex items-center gap-[14px]">
            <div className="size-[44px] animate-pulse rounded-full bg-border-subtle" />
            <div className="flex flex-col gap-[10px]">
              <div className={`${BAR} h-[10px] w-[60px]`} />
              <div className={`${BAR} h-[20px] w-[200px]`} />
            </div>
          </div>
          <div className="flex items-center gap-[25px]">
            <div className={`${BAR} h-[46px] w-[100px]`} />
            <div className={`${BAR} h-[46px] w-[125px]`} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-[16.23px]">
          {/* left: photo and prices */}
          <div className="flex flex-col gap-[16.23px]">
            <div className={`${CARD} h-[187px]`} />
            <div className={`${CARD} h-[200px]`} />
          </div>
          {/* right: stock and the sold chart */}
          <div className="flex flex-col gap-[16.23px]">
            <div className={`${CARD} h-[140px]`} />
            <div className={`${CARD} h-[247px]`} />
          </div>
        </div>
      </div>

      {/* mobile view: the cover, the name and the cards */}
      <div className="flex flex-col lg:hidden">
        <div className="-mx-4 -mt-4 h-[227px] animate-pulse bg-border-subtle sm:-mx-6 sm:-mt-6" />
        <div className="relative -mx-4 -mt-[33px] flex flex-col gap-3 rounded-t-[28px] bg-background-main px-[18px] pb-[18px] pt-[22px] sm:-mx-6 sm:px-6">
          <div className={`${BAR} h-[22px] w-[140px]`} />
          <div className={`${BAR} h-[28px] w-[200px]`} />
          <div className={`${BAR} h-[12px] w-[150px]`} />
        </div>
        <div className="flex flex-col gap-[16px] px-[2px] sm:px-0">
          <div className={`${CARD} h-[170px]`} />
          <div className={`${CARD} h-[140px]`} />
          <div className={`${CARD} h-[180px]`} />
        </div>
      </div>
    </>
  );
}
