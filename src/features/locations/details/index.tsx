import {
  ArrowLeft,
  ArrowDownLeft,
  ChevronRight,
  Pencil,
  Plus,
  Store,
  Truck,
  DotIcon,
} from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";

import superWaxImage from "@/assets/locations/Superwax ankara img.svg";
import hollandisImage from "@/assets/locations/Hollandis wax img.svg";
import swissVoileImage from "@/assets/locations/Swiss volie image.svg";

type StockProduct = {
  id: number;
  name: string;
  image: string;
  quantity: number;
  runsOut: string;
  status: "Low" | "Healthy";
};

const stockProducts: StockProduct[] = [
  {
    id: 1,
    name: "Super Wax Ankara",
    image: superWaxImage,
    quantity: 16,
    runsOut: "About 2 days",
    status: "Low",
  },
  {
    id: 2,
    name: "Hollandis Wax Print",
    image: hollandisImage,
    quantity: 9,
    runsOut: "About 3 days",
    status: "Low",
  },
  {
    id: 3,
    name: "Swiss Voile Lace",
    image: swissVoileImage,
    quantity: 8,
    runsOut: "3 days",
    status: "Healthy",
  },
];

// "About 2 days" -> "2 days" so it reads naturally after "Runs out in"
const trimAbout = (value: string) => value.replace(/^About\s+/i, "");

const STATUS_PILL: Record<StockProduct["status"], string> = {
  Low: "bg-[#FFF1E8] text-[#C46B32]",
  Healthy: "bg-[#E8F6EC] text-[#22A55B]",
};

const LocationDetails = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 rounded-full"
            aria-label="Back to locations"
            onClick={() => navigate("/locations")}
          >
            <ArrowLeft size={16} />
          </Button>

          {/* Title lives inside the summary card on mobile */}
          <div className="hidden sm:block">
            <p className="text-xs text-text-secondary">Location</p>
            <h1 className="text-lg font-bold leading-6 text-text-primary">
              Balogun Stall 3
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" className="hidden rounded-full sm:flex">
            <Pencil size={14} />
            Edit
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="rounded-full px-4 sm:hidden"
          >
            Edit
          </Button>

          <div className="hidden items-center gap-2 sm:flex">
            <Button
              variant="outline"
              className="rounded-full border-secondary-base text-secondary-base hover:bg-[#FAF4ED] hover:text-secondary-base"
            >
              <ArrowDownLeft size={14} />
              Move stock
            </Button>

            <Button className="rounded-full">
              <Plus size={14} />
              Add stock
            </Button>
          </div>
        </div>
      </div>

      {/* Location Summary */}
      <section className="relative overflow-hidden rounded-2xl bg-[#14472B] p-5 text-white sm:p-6">
        {/* Decorative circles */}
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-12 h-48 w-48 rounded-full border border-white/10" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center sm:gap-6">
          {/* Location Information */}
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-subtle px-3 py-1 text-xs font-semibold text-primary-base">
              <Store size={12} />
              Main Shop
            </span>

            <h2 className="mt-3 text-xl font-bold">Balogun Stall 3</h2>

            <p className="mt-1 text-sm text-white/75">
              Line 4, beside the gate, Balogun market
            </p>
          </div>

          {/* Location Statistics: figure first, label underneath */}
          <div className="flex items-start justify-between border-t border-white/15 pt-4 sm:justify-end sm:gap-12 sm:border-0 sm:pt-0">
            <div>
              <p className="text-2xl font-bold leading-none sm:text-3xl">32</p>
              <p className="mt-1.5 text-xs text-white/70">Item</p>
            </div>

            <div>
              <p className="text-2xl font-bold leading-none sm:text-3xl">
                ₦4,860,000
              </p>
              <p className="mt-1.5 text-xs text-white/70">Stock value</p>
            </div>

            <div>
              <p className="text-2xl font-bold leading-none sm:text-3xl">2</p>
              <p className="mt-1.5 text-xs text-white/70">running low</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Stock Actions */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        <Button variant="outline" className="h-11 w-full rounded-full">
          <ArrowDownLeft size={15} />
          Move stock
        </Button>

        <Button className="h-11 w-full rounded-full">
          <Plus size={15} />
          Add stock
        </Button>
      </div>

      {/* Incoming Stock Notice */}
      <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F1E8] p-4">
        <div className="flex items-center gap-3">
          <Truck size={18} className="shrink-0 text-[#C4935F]" />

          <p className="text-sm text-text-primary">
            <span className="font-semibold">80 bundles</span> on the way to
            from maza maza warehouse (TRT-0021) confirm when they arrive.
          </p>
        </div>

        {/* Desktop: Review button. Mobile: chevron */}
        <Button
          variant="outline"
          size="sm"
          className="hidden shrink-0 rounded-full bg-white sm:inline-flex"
        >
          Review
        </Button>
        <ChevronRight
          size={18}
          aria-hidden="true"
          className="shrink-0 text-text-secondary sm:hidden"
        />
      </div>

      {/* Stock List */}
      <section className="sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border-default sm:bg-white">
        <div className="flex items-center justify-between pb-3 sm:border-b sm:border-border-subtle sm:px-5 sm:py-4">
          <h2 className="font-bold text-text-primary">Stock here</h2>
          <p className="hidden text-xs text-text-secondary sm:block">
            {stockProducts.length} Product
          </p>
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block">
          <table className="w-full text-left">
            <thead className="text-xs text-text-secondary">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="py-3 pl-5 pr-8 text-right font-medium">
                  Quantity
                </th>
                <th className="py-3 pl-8 pr-5 font-medium">Runs out in</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {stockProducts.map((product) => (
                <tr key={product.id} className="border-t border-border-subtle">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                      <span className="text-sm font-medium text-text-primary">
                        {product.name}
                      </span>
                    </div>
                  </td>

                  <td className="py-4 pl-5 pr-8 text-right text-sm text-text-primary">
                    {product.quantity}
                  </td>

                  <td
                    className={`py-4 pl-8 pr-5 text-sm ${
                      product.status === "Low"
                        ? "text-[#C46B32]"
                        : "text-text-secondary"
                    }`}
                  >
                    {product.runsOut}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center rounded-full py-1 pl-1 pr-3 text-xs font-medium ${
                        STATUS_PILL[product.status]
                      }`}
                    >
                      <DotIcon size={20} strokeWidth={5} />
                      {product.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Product Cards */}
        <div className="space-y-3 sm:hidden">
          {stockProducts.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-3 rounded-xl border border-border-default bg-white p-3"
            >
              <img
                src={product.image}
                alt={product.name}
                className="h-14 w-14 shrink-0 rounded-lg object-cover"
              />

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-text-primary">
                  {product.name}
                </h3>

                <p className="mt-1 text-xs text-text-secondary">
                  Quantity:{" "}
                  <span className="font-medium text-text-primary">
                    {product.quantity}
                  </span>
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <p
                  className={`text-xs font-medium ${
                    product.status === "Low"
                      ? "text-[#C46B32]"
                      : "text-text-secondary"
                  }`}
                >
                  Runs out in {trimAbout(product.runsOut)}
                </p>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                    STATUS_PILL[product.status]
                  }`}
                >
                  {product.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LocationDetails;