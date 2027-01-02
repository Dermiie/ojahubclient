import { Button } from '@/components/ui/button';

const CTA = () => {
  return (
    <section className="bg-white px-6 py-16 md:px-10 lg:py-20">
      <div className="relative mx-auto flex min-h-[252px] w-full max-w-[1240px] items-center overflow-hidden rounded-2xl bg-[#257349] px-[18px] py-6 md:h-[418px] md:min-h-0 md:rounded-[36px] md:px-[88px] md:py-0">
        {/* MOBILE DECORATIVE CURVES */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden md:hidden">
          <div className="absolute left-[28%] top-1/2 size-[280px] -translate-y-1/2 rounded-full border-[35px] border-[#3B9568]/70" />

          <div className="absolute left-[38%] top-1/2 size-[340px] -translate-y-1/2 rounded-full border-[35px] border-[#3B9568]/70" />

          <div className="absolute left-[48%] top-1/2 size-[400px] -translate-y-1/2 rounded-full border-[35px] border-[#3B9568]/70" />
        </div>

        {/* DESKTOP DECORATIVE CURVES */}
        <div className="pointer-events-none absolute inset-0 hidden translate-x-[400px] overflow-hidden md:block">
          <div className="absolute left-[8.55%] top-1/2 size-[550px] -translate-y-1/2 rounded-full border-[70px] border-[#3B9568]/70 [clip-path:inset(0_0_0_50%)]" />

          <div className="absolute left-[2.1%] top-1/2 size-[750px] -translate-y-1/2 rounded-full border-[70px] border-[#3B9568]/70 [clip-path:inset(0_0_0_50%)]" />
        </div>

        {/* Text and buttons */}
        <div className="relative z-10 w-full">
          <h2 className="font-dm-sans text-[23px] font-bold leading-[1.12] tracking-tight text-white md:text-4xl">
            Stop checking alerts.
            <br />
            Start trading.
          </h2>

          {/* Supporting text: mobile only */}
          <p className="mt-2 max-w-[280px] font-dm-sans text-base leading-snug text-white md:hidden">
            Try OjaHub free for 7 days. No card needed.
          </p>

          {/* Buttons */}
          <div className="mt-5 flex flex-col gap-3 md:mt-6 md:flex-row md:items-center md:gap-[10px]">
            <Button className="h-10 w-full rounded-full bg-[#F5F7F5] px-7 font-dm-sans text-sm font-medium text-[#173D2A] hover:bg-white md:h-11 md:w-auto md:text-xs">
              Start free trial
            </Button>

            <Button
              variant="outline"
              className="h-10 w-full rounded-full border border-white/50 bg-transparent px-7 font-dm-sans text-sm font-medium text-white hover:bg-white/10 hover:text-white md:h-11 md:w-auto md:text-xs"
            >
              Sign in
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
