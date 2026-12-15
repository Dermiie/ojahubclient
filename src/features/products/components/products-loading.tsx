// What shows while the products are loading: grey boxes in the shape of the page.

// one soft grey bar that pulses
const BAR = "animate-pulse rounded-full bg-border-subtle";

export default function ProductsLoading() {
  return (
    <>
      {/* desktop: three summary boxes and a table with a few rows */}
      <div className="hidden flex-col gap-[26px] lg:flex">
        <div className="grid grid-cols-3 gap-[16px]">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-[134px] animate-pulse rounded-[28px] bg-border-subtle"
            />
          ))}
        </div>

        <div className="flex flex-col rounded-[28.94px] border-[1.03px] border-background-muted">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center gap-[12.4px] border-b border-border-subtle px-[24.805px] py-[12.4px] last:border-b-0"
            >
              <div className="size-[45.48px] shrink-0 animate-pulse rounded-[13.44px] bg-border-subtle" />
              <div className="flex flex-1 flex-col gap-2">
                <div className={`${BAR} h-[14px] w-[180px]`} />
                <div className={`${BAR} h-[10px] w-[80px]`} />
              </div>
              <div className={`${BAR} h-[14px] w-[70px]`} />
              <div className={`${BAR} ml-10 h-[14px] w-[40px]`} />
              <div className={`${BAR} ml-10 h-[28px] w-[90px]`} />
            </div>
          ))}
        </div>
      </div>

      {/* mobile: a few cards */}
      <div className="flex flex-col gap-[10px] lg:hidden">
        {[0, 1, 2, 3].map((card) => (
          <div
            key={card}
            className="flex items-center gap-3 rounded-[22px] border border-border-default p-3"
          >
            <div className="size-14 shrink-0 animate-pulse rounded-[16px] bg-border-subtle" />
            <div className="flex flex-1 flex-col gap-2">
              <div className={`${BAR} h-[14px] w-[60%]`} />
              <div className={`${BAR} h-[10px] w-[40%]`} />
            </div>
            <div className={`${BAR} h-[18px] w-[28px]`} />
          </div>
        ))}
      </div>
    </>
  );
}