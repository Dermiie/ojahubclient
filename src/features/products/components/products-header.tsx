// Top of the Products page.... the label, the title and the two buttons

import { useNavigate } from "react-router";
import truckIcon from "../assets/icons/truck.svg";
import addIcon from "../assets/icons/add.svg";
import searchIcon from "../assets/icons/search-mobile.svg";
import closeIcon from "../assets/icons/close.svg";
import logoMobile from "../assets/icons/logo-mobile.svg";
import { Button } from "@/components/ui/button";

// the page gives us the search text, a way to change it, and the open or closed search bar (mobile)
type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  searchOpen: boolean;
  onSearchOpenChange: (open: boolean) => void;
};

export default function ProductsHeader({
  search,
  onSearchChange,
  searchOpen,
  onSearchOpenChange,
}: Props) {
  // lets a button take the user to another page
  const navigate = useNavigate();

  // close the search bar and clear what was typed, so the whole list comes back
  const closeSearch = () => {
    onSearchChange("");
    onSearchOpenChange(false);
  };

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
        {searchOpen ? (
          <>
            {/* the search bar, it takes the place of the logo, the title and the buttons */}
            <div className="flex h-[46px] min-w-0 flex-1 items-center gap-[10px] rounded-full border border-border-default bg-background-card px-4">
              <img src={searchIcon} alt="" className="size-5 shrink-0" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent text-[16px] tracking-[-0.02em] text-text-primary outline-none placeholder:text-text-tertiary"
              />
            </div>

            {/* the close button, it also clears the search */}
            <button
              type="button"
              aria-label="Close search"
              onClick={closeSearch}
              className="flex size-[46px] shrink-0 items-center justify-center rounded-full border border-border-default bg-white"
            >
              <img src={closeIcon} alt="" className="size-5" />
            </button>
          </>
        ) : (
          <>
            {/* the logo and the title */}
            <div className="flex items-center gap-3">
              <img src={logoMobile} alt="Ojahub" className="size-[46px]" />
              <h1 className="text-[30px] font-bold leading-[34px] text-text-primary">
                Stock
              </h1>
            </div>

            {/* the search and add buttons on the right */}
            <div className="ml-auto flex items-center gap-2">
              {/* the search button opens the search bar */}
              <button
                type="button"
                aria-label="Search"
                onClick={() => onSearchOpenChange(true)}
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
          </>
        )}
      </div>
    </>
  );
}
