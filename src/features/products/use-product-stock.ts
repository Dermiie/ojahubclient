// Gets the stock of every product at every location, from the locations API.
import { useQueries } from "@tanstack/react-query";
import {
  getLocation,
  locationKeys,
  useStockLocations,
} from "@/api/locations/locationsApi";

// ask for the most products the server allows in one go
const LIMIT = 100;

export function useProductStock() {
  const { data: locations = [] } = useStockLocations();

  // one request for each location
  const results = useQueries({
    queries: locations.map((location) => ({
      queryKey: locationKeys.detail(location.id, { limit: LIMIT }),
      queryFn: () => getLocation(location.id, { limit: LIMIT }),
    })),
  });

  // product id -> location id -> quantity
  const stock: Record<string, Record<string, number>> = {};
  // product id -> the level where we call it low
  const lowLevel: Record<string, number> = {};

  results.forEach((result, index) => {
    const locationId = locations[index].id;
    result.data?.items.forEach((item) => {
      if (!stock[item.productId]) stock[item.productId] = {};
      stock[item.productId][locationId] = item.quantity;
      // the server says low is at or below its threshold, the table says under the level, so +1
      lowLevel[item.productId] = Math.max(
        lowLevel[item.productId] ?? 0,
        item.lowStockThreshold + 1,
      );
    });
  });

  return { stock, lowLevel };
}
