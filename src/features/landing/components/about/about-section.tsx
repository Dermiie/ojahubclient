const AboutSection = () => {
  return (
    <section className="w-full bg-[#104B32] py-16 text-white md:py-20">
      <div className="mx-auto w-[90%] max-w-[1440px]">
        {/* Introductory quote */}
        <blockquote className="max-w-2xl">
          <p className="text-xl font-medium leading-snug md:text-2xl">
            "Most business software is built for card payments, steady internet
            and fixed prices. Nigerian markets run on bank transfers, trust and
            prices that change with every customer. We built OjaHub for that."
          </p>

          <cite className="mt-4 block text-xs not-italic text-white/60">
            The OjaHub team
          </cite>
        </blockquote>

        {/* Three-column timeline */}
        <div className="relative mt-16">
          {/* Vertical connecting line - mobile */}
          <div className="absolute bottom-2 left-[7px] top-2 w-px bg-white/30 md:hidden" />

          {/* Horizontal connecting line - tablet and desktop */}
          <div className="absolute left-2 right-2 top-2 hidden h-px bg-white/30 md:block" />

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {/* First column */}
            <div className="relative flex gap-4 md:block">
              <div className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#B8F5CE] text-[9px] font-semibold text-[#104B32]">
                1
              </div>

              <div>
                <h3 className="text-sm font-semibold md:mt-3">What we saw</h3>

                <p className="mt-2 max-w-sm text-xs leading-relaxed text-white/70">
                  Goods released on fake transfer alerts. Credit kept in
                  notebooks that got lost. Better sellers couldn't get right
                  before the harvest rush.
                </p>
              </div>
            </div>

            {/* Second column */}
            <div className="relative flex gap-4 md:block">
              <div className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#B8F5CE] text-[9px] font-semibold text-[#104B32]">
                2
              </div>

              <div>
                <h3 className="text-sm font-semibold md:mt-3">What we built</h3>

                <p className="mt-2 max-w-sm text-xs leading-relaxed text-white/70">
                  An invoice that comes with its own bank account number, so
                  every transfer becomes trackable. Stock and credit in the same
                  place.
                </p>
              </div>
            </div>

            {/* Third column */}
            <div className="relative flex gap-4 md:block">
              <div className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#B8F5CE] text-[9px] font-semibold text-[#104B32]">
                3
              </div>

              <div>
                <h3 className="text-sm font-semibold md:mt-3">
                  Where we're going
                </h3>

                <p className="mt-2 max-w-sm text-xs leading-relaxed text-white/70">
                  A ledger every trader in every city can trust, working on any
                  phone and any network.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
