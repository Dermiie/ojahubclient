import { Button } from '@/components/ui/button';
import heroPic from '@/assets/hero pic1.svg';
import hero2 from '@/assets/hero pic2.svg';
import hero3 from '@/assets/hero pic3.svg';
const Hero = () => {
  return (
    <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 md:grid-cols-2 md:px-10 lg:py-20">
      {/* Hero content */}
      <div>
        <p className="mb-4 text-sm font-medium text-green-800">About Ojahub</p>

        <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight text-[#17251E] md:text-5xl lg:text-6xl">
          Built for the way Nigerian markets trade.
        </h1>

        <p className="mt-5 max-w-lg text-sm leading-relaxed text-gray-600 md:text-base">
          We help wholesale traders get paid safely, keep track of credit and
          know exactly what stock they have, from Balogun to Kantin Kwari.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Button className="rounded-full bg-[#298D5B] px-6 py-5 hover:bg-[#20784E]">
            Start free trial
          </Button>

          <Button
            variant="outline"
            className="rounded-full border-gray-300 px-6 py-5"
          >
            Meet the team
          </Button>
        </div>
      </div>

      {/* Hero images */}
      <div className="mx-auto grid h-[476px] w-full max-w-[506px] grid-cols-[1.2fr_1fr] gap-3 md:h-[476px] md:gap-6">
        <img
          src={heroPic}
          alt="Nigerian market trader"
          className="h-full w-full rounded-xl object-cover"
        />

        <div className="grid gap-3">
          <img
            src={hero2}
            alt="Market shop"
            className="h-full min-h-0 w-full rounded-xl object-cover"
          />

          <img
            src={hero3}
            alt="Market trader"
            className="h-full min-h-0 w-full rounded-xl object-cover"
          />
        </div>
      </div>
    </section>
  );
};

export default Hero;
