import ringsImage from '@/features/products/assets/icons/card-rings.svg';
import cardImage from '@/assets/Images/dashboard-card.png';
import { Button } from '../ui/button';

export default function DashboardCard() {
  return (
    <div className="relative flex gap-[6.201px] overflow-hidden rounded-[24.805px] bg-primary-active px-[20.671px] py-10 text-text-inverse">
      <div className=" md:w-[55%] space-y-3">
        <img
          src={ringsImage}
          alt=""
          className="absolute right-0 top-0 h-[134px] w-[136px] max-w-none"
        />
        <div className="space-y-4">
          <p className="text-b3-medium">Today's Sale</p>
          <h2 className="text-h2-bold">₦0</h2>
          <p>
            No sales yet. Send your first invoice on WhatsApp and watch the
            payment confirm itself.{' '}
          </p>
        </div>
        <div className="flex flex-col gap-3 mt-8">
          <Button
            className={'bg-background-main text-text-primary rounded-2xl w-fit'}
          >
            + Create first invoice
          </Button>
          <Button
            variant={'outline'}
            className={'bg-primary-active rounded-2xl w-fit'}
          >
            See how it works
          </Button>
          z
        </div>
      </div>
      <div className="w-[45%] flex items-center justify-center  hidden md:flex">
        <img src={cardImage} className="size-60 object-contain" />
      </div>
    </div>
  );
}
