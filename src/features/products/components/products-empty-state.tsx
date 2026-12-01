// Shown on the Products page when there are no products yet
import { useNavigate } from "react-router";
import emptyIllustration from "../assets/icons/empty-products.svg";
import addIcon from "../assets/icons/add.svg";
import { Button } from "@/components/ui/button";

export default function ProductsEmptyState() {
  // lets the button take the user to another page
  const navigate = useNavigate();

  return (
    <>
      {/* desktop view: a dashed card with the picture, the message and the button */}
      <div className="hidden flex-col items-center rounded-[28px] border border-dashed border-[#C9CFCC] px-8 py-14 lg:flex">
        {/* the picture */}
        <img src={emptyIllustration} alt="" className="h-[187px] w-[250px]" />

        {/* the title */}
        <div className="pt-[21px]">
          <h2 className="text-[26px] font-bold leading-[31.2px] tracking-[-0.6px] text-[#101A14]">
            No products yet
          </h2>
        </div>

        {/* the grey line under the title */}
        <div className="max-w-[480px] px-[5.11px] pt-[8.9px]">
          <p className="text-center text-[16px] leading-[24.8px] text-[#4A5650]">
            Add what you sell, with your retail and wholesale prices. Each
            product takes about a minute.
          </p>
        </div>

        {/* Add product opens the Add product form */}
        <div className="pt-[22px]">
          <Button
            onClick={() => navigate("/products/new")}
            className="h-[46px] gap-1.5 whitespace-nowrap rounded-full px-3 text-[16px] tracking-[-0.02em]"
          >
            <img src={addIcon} alt="" className="size-5" />
            Add product
          </Button>
        </div>
      </div>

      {/* mobile view: no card, a smaller picture and text, and the button says Add products */}
      <div className="flex flex-col items-center px-1 pb-3 pt-7 lg:hidden">
        {/* the picture */}
        <img src={emptyIllustration} alt="" className="h-[150px] w-[200px]" />

        {/* the title */}
        <div className="pt-[15px]">
          <h2 className="text-[22px] font-bold leading-[26.4px] tracking-[-0.6px] text-[#101A14]">
            No products yet
          </h2>
        </div>

        {/* the grey line under the title */}
        <div className="px-[6px] pt-[9.13px]">
          <p className="text-center text-[15px] leading-[23.25px] text-[#4A5650]">
            Add what you sell, with your retail and wholesale prices. Each
            product takes about a minute.
          </p>
        </div>

        {/* Add products opens the Add product form */}
        <div className="pt-[22px]">
          <Button
            onClick={() => navigate("/products/new")}
            className="h-[46px] gap-1.5 whitespace-nowrap rounded-full px-3 text-[16px] tracking-[-0.02em]"
          >
            <img src={addIcon} alt="" className="size-5" />
            Add products
          </Button>
        </div>
      </div>
    </>
  );
}
