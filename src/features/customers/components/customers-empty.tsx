import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

type CustomersEmptyProps = {
  onAdd: () => void;
};

/** Doc-file + User illustration */
function EmptyIllustration() {
  return (
    <div className="relative h-37.5 w-50 md:h-46.75 md:w-62.5 ">
      {/* back sheet */}
      <div className="absolute left-[15.9px] md:left-[20.16px] top-[22.12px] md:top-[27.57px] h-24 md:h-[119.7px] w-30 md:w-[149.6px] -rotate-8 rounded-[22px] bg-primary-subtle/80" />

      {/* front document card */}
      <div className="absolute left-14.5 md:left-[72.64px] top-4.25 md:top-5 h-24 md:h-[119.7px] w-30 md:w-[149.6px] rounded-[22px] border md:border-[1.25px] border-background-muted bg-background-main flex flex-col gap-2.25 md:gap-[11.22px] px-4 md:px-[19.95px] pb-7.25 md:pb-9 pt-5.5 md:pt-[27.5px] ">
        {/* document lines */}
        <div className="h-2.25 md:h-[11.22px] w-15.5 md:w-[77.3px] rounded-full bg-background-muted " />
        <div className="h-2.25 md:h-[11.22px] w-22 md:w-27.5 rounded-full bg-border-subtle" />
        <div className="h-2.25 md:h-[11.22px] w-11 md:w-13.75 rounded-full bg-border-subtle" />
      </div>
      {/* Users avatar */}
      <div className="absolute top-19.5 left-30 md:top-[97.24px] md:left-[149.93px] flex h-15 w-15 md:h-[74.8px] md:w-[74.8px] items-center justify-center rounded-full bg-primary-hover text-text-inverse shadow-md">
        <Users className="h-5 w-[23.4px] md:h-8 md:w-7.5 " strokeWidth={2.25} />
      </div>
    </div>
  );
}

export default function CustomersEmpty({ onAdd }: CustomersEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center md:rounded-[28px] md:border md:border-dashed md:border-border-default bg-white px-1 pt-7 pb-3 md:px-8 md:py-14 text-center sm:min-h-105 min-h-90">
      <EmptyIllustration />

      <h2 className="pt-3.75 md:pt-5.25 md:text-h3-bold text-[#101A14] text-h4-bold">
        No customers yet
      </h2>

      <p className="pt-[9.25px] md:pt-[8.9px] text-[15px] md:text-[16px] font-normal leading-[23.25px] md:leading-[24.8px] tracking-[0%] text-[#4A5650] max-w-115 ">
        Add the people you sell to. Save their WhatsApp number and price tier
        once, and every invoice fills in itself.
      </p>

      {/* Add Customer Button */}
      <Button
        onClick={onAdd}
        className="mt-5.5 h-11.5 rounded-[30px] bg-primary-base py-2.5 md:py-3.25 md:px-3 px-4 text-text-inverse hover:bg-primary-hover flex items-center justify-center gap-1.5"
      >
        <Plus className="size-5" strokeWidth={2.25} />
        <p className="text-h5-medium md:text-b1-medium">Add customer</p>
      </Button>
    </div>
  );
}
