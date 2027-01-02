import moneyImage from '@/assets/whatwecare1.svg';
import conditionsImage from '@/assets/whatwecare2.svg';
import tradersImage from '@/assets/whatwecare3.svg';

const CareSection = () => {
  return (
    <section className="w-full bg-white py-12 md:py-16 font-dm-sans">
      <div className="mx-auto w-[90%] max-w-[1440px]">
        <h2 className="mb-8 text-center text-2xl font-dm-sans font-bold text-[#292929]">
          What we care about.
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <img
            src={moneyImage}
            alt="Money you can trust"
            className="h-full w-full aspect-[4/3] rounded-xl object-cover"
          />

          <img
            src={conditionsImage}
            alt="Made for real conditions"
            className="h-full w-full aspect-[4/3] rounded-xl object-cover"
          />

          <img
            src={tradersImage}
            alt="Built with traders"
            className="h-full w-full aspect-[4/3] rounded-xl object-cover"
          />
        </div>
      </div>
    </section>
  );
};

export default CareSection;
