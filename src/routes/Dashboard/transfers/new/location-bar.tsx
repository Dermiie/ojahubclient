import { useState } from "react";
import { ArrowUpDown, Check, ChevronDown, MapPin, Plus } from "lucide-react";
import { Link } from "react-router";
import warehouseIcon from "@/assets/icons/warehouse.svg";
import storeIcon from "@/assets/icons/store.svg";
import type {
  LocationKind,
  StockLocation,
} from "@/routes/Dashboard/transfers/transfersApi";
import Modal from "./modal";

const KIND_LABEL: Record<LocationKind, string> = {
  warehouse: "Warehouse",
  main_shop: "Main shop",
  shop: "Shop",
};

// The warehouse (Maza Maza) has its own icon; every kind of shop uses the store icon
function LocationGlyph({ kind }: { kind: LocationKind }) {
  return (
    <img
      src={kind === "warehouse" ? warehouseIcon : storeIcon}
      alt=""
      className="h-5 w-5"
    />
  );
}

function LocationIcon({ kind }: { kind: LocationKind }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        kind === "warehouse" ? "bg-[#F8EFE4]" : "bg-primary-subtle"
      }`}
    >
      <LocationGlyph kind={kind} />
    </span>
  );
}

interface LocationBoxProps {
  label: "From" | "To";
  location?: StockLocation;
  onClick: () => void;
}

function LocationBox({ label, location, onClick }: LocationBoxProps) {
  const isFrom = label === "From";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left md:py-2.5 ${
        isFrom
          ? "bg-[#F8EFE4] md:rounded-r-none md:pr-8"
          : "bg-primary-subtle md:rounded-l-none md:pl-8"
      }`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background-main text-icon-grey md:h-9 md:w-9">
        {location ? (
          <LocationGlyph kind={location.kind} />
        ) : (
          <MapPin size={18} aria-hidden="true" />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={`block text-b3-regular ${isFrom ? "text-[#8A5A2B]" : "text-primary-base"}`}
        >
          {label}
        </span>
        <span className="block truncate text-b2-regular font-semibold text-text-primary md:text-[13px]">
          {location ? location.name : "Choose a location"}
        </span>
      </span>

      <ChevronDown
        size={16}
        aria-hidden="true"
        className="shrink-0 text-icon-grey"
      />
    </button>
  );
}

interface LocationBarProps {
  locations: StockLocation[];
  fromId: string | null;
  toId: string | null;
  onChangeFrom: (id: string) => void;
  onChangeTo: (id: string) => void;
  onSwap: () => void;
}

export default function LocationBar({
  locations,
  fromId,
  toId,
  onChangeFrom,
  onChangeTo,
  onSwap,
}: LocationBarProps) {
  const [picking, setPicking] = useState<"from" | "to" | null>(null);

  const from = locations.find((location) => location.id === fromId);
  const to = locations.find((location) => location.id === toId);

  // The popup shows the current choice with a tick, and blocks the other side's choice
  const selectedId = picking === "from" ? fromId : toId;
  const blockedId = picking === "from" ? toId : fromId;

  const choose = (id: string) => {
    if (picking === "from") onChangeFrom(id);
    else onChangeTo(id);
    setPicking(null);
  };

  return (
    <>
      <div className="relative grid gap-2 md:grid-cols-2 md:gap-0">
        <LocationBox
          label="From"
          location={from}
          onClick={() => setPicking("from")}
        />

        <button
          type="button"
          onClick={onSwap}
          aria-label="Swap From and To"
          className="absolute right-10 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#14452F] text-text-inverse ring-4 ring-background-main md:left-1/2 md:right-auto md:-translate-x-1/2"
        >
          <ArrowUpDown size={16} aria-hidden="true" />
        </button>

        <LocationBox
          label="To"
          location={to}
          onClick={() => setPicking("to")}
        />
      </div>

      <Modal
        open={picking !== null}
        onClose={() => setPicking(null)}
        title="Choose location"
      >
        <ul className="flex flex-col gap-1">
          {locations.map((location) => {
            const isSelected = location.id === selectedId;
            const isBlocked = location.id === blockedId;

            return (
              <li key={location.id}>
                <button
                  type="button"
                  disabled={isBlocked}
                  onClick={() => choose(location.id)}
                  className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-background-card disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <LocationIcon kind={location.kind} />

                  <span className="min-w-0 flex-1">
                    <span className="block text-b2-regular font-semibold text-text-primary">
                      {location.name}
                    </span>
                    <span className="block text-b3-regular text-text-secondary">
                      {KIND_LABEL[location.kind]} · {location.itemCount} items
                      {isBlocked ? " · already chosen" : ""}
                    </span>
                  </span>

                  {isSelected && (
                    <Check
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-[#14452F]"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <Link
          to="/locations"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-border-default py-3 text-b2-regular font-semibold text-text-primary hover:bg-background-card"
        >
          <Plus size={16} aria-hidden="true" />
          {/* The desktop and mobile designs word this button differently */}
          <span className="md:hidden">Add a location</span>
          <span className="hidden md:inline">Add another product</span>
        </Link>
      </Modal>
    </>
  );
}
