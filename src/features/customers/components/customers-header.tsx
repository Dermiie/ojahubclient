import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import mobileLogo from "@/assets/logo/colored-mobile-logo.svg";

type CustomersHeaderProps = {
  onAdd: () => void;
};

export default function CustomersHeader({ onAdd }: CustomersHeaderProps) {
  return (
    <>
      {/* Desktop view */}
      <header className="hidden items-center justify-between lg:flex">
        <div className="flex flex-col gap-2.5">
          <span className="text-[16px] font-normal leading-[100%] tracking-[-2%] text-text-secondary">People</span>
          <h1 className="text-h3-semibold text-text-primary">
            Customers
          </h1>
        </div>

        <Button
          onClick={onAdd}
          className="h-11.5 rounded-[30px] bg-primary-base py-3.25 px-3 text-text-inverse hover:bg-primary-hover flex items-center justify-center gap-1.5"
        >
          <Plus className="size-5" strokeWidth={2.25} />
          <p className="text-h5-medium md:text-b1-medium">Add customer</p>
        </Button>
      </header>

      {/* Mobile + Tablet view */}
      <header className="flex justify-between items-center lg:hidden">
        <div className="flex items-center gap-3">
          <img src={mobileLogo} alt="Logo" className="h-11.5 w-11.5" />
          <h1 className="text-h3-bold text-text-primary">Customers</h1>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onAdd}
            className="flex size-11.5 items-center justify-center rounded-full bg-primary-base hover:bg-primary-hover"
          >
            <Plus className="size-5 text-text-inverse" strokeWidth={2.25} />
          </button>
        </div>
      </header>
    </>
  );
}
