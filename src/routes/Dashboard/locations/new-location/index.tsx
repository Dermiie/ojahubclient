import { useState } from "react";
import { useNavigate } from "react-router";
import {  Check, Store, Warehouse, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import lessThan  from "../../../../assets/locations/LessThan.svg"

type LocationType = "shop" | "warehouse";

const NewLocation = () => {
  const navigate = useNavigate();

  const [locationType, setLocationType] = useState<LocationType>("shop");
  const [isMainLocation, setIsMainLocation] = useState(false);

  const isShop = locationType === "shop";
  const isWarehouse = locationType === "warehouse";

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 rounded-full"
          aria-label="Back to locations"
          onClick={() => navigate("/locations")}
        >
          <img src={lessThan} alt="Less than" />
        </Button>

        <div>
          <p className="text-xs text-text-secondary">Location</p>
          <h1 className="text-lg font-bold leading-6 text-text-primary">
            New Location
          </h1>
        </div>
      </div>

      {/* Location Form */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mx-auto w-full max-w-[680px] space-y-6 rounded-3xl bg-white p-4 sm:border sm:border-border-default sm:p-6"
      >
        {/* Location Type */}
        <div>
          <p
            id="location-type-label"
            className="mb-3 text-sm font-bold text-text-primary"
          >
            Type
          </p>

          <div
            role="radiogroup"
            aria-labelledby="location-type-label"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {/* Shop Option */}
            <button
              type="button"
              role="radio"
              aria-checked={isShop}
              onClick={() => setLocationType("shop")}
              className={`flex items-center gap-3 rounded-2xl border border-primary-base bg-white p-4 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2 ${
                isShop ? "ring-1 ring-primary-base" : ""
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-base text-white">
                <Store size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-text-primary">
                  Stall or Shop
                </p>
                <p className="text-xs text-text-secondary">Where you sell</p>
              </div>

              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  isShop ? "border-primary-base" : "border-border-strong"
                }`}
              >
                {isShop && (
                  <span className="block h-2.5 w-2.5 rounded-full bg-primary-base" />
                )}
              </span>
            </button>

            {/* Warehouse Option */}
            <button
              type="button"
              role="radio"
              aria-checked={isWarehouse}
              onClick={() => setLocationType("warehouse")}
              className={`flex items-center gap-3 rounded-2xl border border-secondary-base bg-[#FAF4ED] p-4 text-left transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-base focus-visible:ring-offset-2 ${
                isWarehouse ? "ring-1 ring-secondary-base" : ""
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E8DA] text-secondary-base">
                <Warehouse size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-text-primary">
                  Warehouse
                </p>
                <p className="text-xs text-text-secondary">
                  Where you store your stock
                </p>
              </div>

              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  isWarehouse ? "border-secondary-base" : "border-border-strong"
                }`}
              >
                {isWarehouse && (
                  <span className="block h-2.5 w-2.5 rounded-full bg-secondary-base" />
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Location Details */}
        <div className="space-y-4">
          <p className="text-xs font-medium text-text-secondary">Details</p>

          {/* Location Name */}
          <div>
            <label
              htmlFor="locationName"
              className="mb-1.5 block text-sm font-bold text-text-primary"
            >
              Location Name
            </label>

            <div className="flex items-center gap-2 rounded-xl border border-border-default px-3.5 transition-colors focus-within:border-primary-base">
              <Store size={16} className="shrink-0 text-text-secondary" />

              <input
                id="locationName"
                type="text"
                placeholder="e.g. Maza Maza warehouse 2"
                className="h-11 w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
              />
            </div>
          </div>

          {/* Landmark */}
          <div>
            <label
              htmlFor="landmark"
              className="mb-1.5 block text-sm font-bold text-text-primary"
            >
              Landmark
            </label>

            <div className="flex items-center gap-2 rounded-xl border border-border-default px-3.5 transition-colors focus-within:border-primary-base">
              <MapPin size={16} className="shrink-0 text-text-secondary" />

              <input
                id="landmark"
                type="text"
                placeholder="e.g. Opposite the filling station"
                className="h-11 w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-tertiary"
              />
            </div>

            <p className="mt-1.5 text-xs text-text-tertiary">
              A landmark helps people find this place easily.
            </p>
          </div>
        </div>

        {/* Main Location Checkbox */}
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-primary-subtle p-4">
          <div>
            <p className="text-sm font-bold text-text-primary">
              Make this my main location
            </p>
            <p className="mt-0.5 text-xs text-text-secondary">
              New invoices, sales and transfers start here first.
            </p>
          </div>

          <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
            <input
              type="checkbox"
              checked={isMainLocation}
              onChange={(e) => setIsMainLocation(e.target.checked)}
              className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-md border-2 border-primary-base bg-white outline-none transition-colors checked:bg-primary-base focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2"
            />
            <Check
              size={14}
              strokeWidth={3}
              className="pointer-events-none relative text-white opacity-0 peer-checked:opacity-100"
            />
          </span>
        </label>

        {/* Form Actions */}
        <div className="flex flex-col-reverse items-center gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-full px-6 sm:w-auto"
            onClick={() => navigate("/locations")}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            className="h-11 w-full rounded-full px-6 sm:w-auto"
          >
            Save Location
          </Button>
        </div>
      </form>
    </div>
  );
};

export default NewLocation;