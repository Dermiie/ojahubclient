// Top of the Products page.... the label, the title and the two buttons

import { useNavigate } from "react-router";
import truckIcon from "../assets/icons/truck.svg";
import addIcon from "../assets/icons/add.svg";
import searchIcon from "../assets/icons/search-mobile.svg";
import logoMobile from "../assets/icons/logo-mobile.svg";
import { Button } from "@/components/ui/button";

export default function ProductsHeader() {
  // lets a button take the user to another page
  const navigate = useNavigate();

  return (
    <>
      {/* desktop view */}
      <div className="hidden flex-wrap items-end justify-between gap-4 lg:flex">
        {/* the title and the label */}
        <div className="flex flex-col gap-[4.838px]">
          <span className="text-[11.289px] text-text-secondary">Stock</span>
          <h1 className="text-[27.416px] font-bold leading-[32.254px] tracking-[-0.8064px] text-text-primary">
            Products
          </h1>
        </div>

        {/* the two buttons on the right */}
        <div className="flex items-center gap-[25px]">
          {/* Move stock opens the Transfers page */}
          <Button
            variant="outline"
            onClick={() => navigate("/transfers")}
            className="h-[46px] w-[145px] gap-1.5 rounded-full px-3 text-[16px] tracking-[-0.02em]"
          >
            <img src={truckIcon} alt="" className="size-5" />
            Move stock
          </Button>

          {/* Add Product opens the Add product form, the width follows the text */}
          <Button
            onClick={() => navigate("/products/new")}
            className="h-[46px] gap-1.5 whitespace-nowrap rounded-full px-4 text-[16px] tracking-[-0.02em]"
          >
            <img src={addIcon} alt="" className="size-5" />
            Add Product
          </Button>
        </div>
      </div>

      {/* mobile view */}
      <div className="flex items-center gap-3 lg:hidden">
        {/* the logo and the title */}
        <div className="flex items-center gap-3">
          <img src={logoMobile} alt="Ojahub" className="size-[46px]" />
          <h1 className="text-[30px] font-bold leading-[34px] text-text-primary">
            Stock
          </h1>
        </div>

        {/* the search and add buttons on the right */}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            aria-label="Search"
            className="flex size-[46px] items-center justify-center rounded-full border border-border-default bg-white"
          >
            <img src={searchIcon} alt="" className="size-5" />
          </button>

          {/* the add button opens the Add product page for now */}
          <button
            type="button"
            aria-label="Add stock"
            onClick={() => navigate("/products/new")}
            className="flex size-[46px] items-center justify-center rounded-full bg-primary-base"
          >
            <img src={addIcon} alt="" className="size-5" />
          </button>
        </div>
      </div>
    </>
  );
}
