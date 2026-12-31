// The Opening stock list on the mobile Edit page: just shows the numbers, no changing here.
import { Link, useParams } from "react-router";
import { useStockLocations } from "@/api/locations/locationsApi";
import { useProductStock } from "../use-product-stock";

type Props = {
  unit: string;
};

export default function EditProductStock({ unit }: Props) {
  // the id of the product being edited, from the address
  const { productId } = useParams();

  // the real locations, and how many of each product are at each one
  const { data: locations = [] } = useStockLocations();
  const { stock } = useProductStock();

  // only the locations that have some stock of this product
  const rows = locations
    .map((place) => ({
      id: place.id,
      name: place.name,
      amount: stock[productId ?? ""]?.[place.id] ?? 0,
    }))
    .filter((row) => row.amount > 0);

  return (
    // mobile only, the desktop design does not have this
    <div className="mt-6 flex flex-col gap-[10px] lg:hidden">
      <h2 className="text-[16px] font-medium leading-[1.3] text-text-primary">
        Opening stock
      </h2>

      {/* one box for each location */}
      {rows.map((row) => (
        <div
          key={row.id}
          className="flex items-center justify-between rounded-[18px] border border-border-default px-[14px] py-3 text-[16px] font-medium leading-[1.3] text-text-primary"
        >
          {/* the full name from the locations list */}
          <span>{row.name}</span>
          <span>
            {row.amount} {row.amount === 1 ? unit : `${unit}s`}
          </span>
        </div>
      ))}

      {/* nothing in stock yet */}
      {rows.length === 0 && (
        <p className="text-[14px] leading-[1.3] text-text-secondary">
          No stock yet.
        </p>
      )}

      {/* the note, the link goes to the Add or adjust stock page with this product picked */}
      <p className="text-[12px] leading-[1.3] tracking-[-0.02em] text-text-secondary">
        To change counts later, use{" "}
        <Link
          to={`/products/stock?product=${productId}`}
          className="font-medium text-[#257349]"
        >
          Add or adjust stock
        </Link>{" "}
        so every change is recorded.
      </p>
    </div>
  );
}
