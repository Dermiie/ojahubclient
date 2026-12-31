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
  const { data: locations = [], isLoading: locationsLoading } =
    useStockLocations();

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

  // true while the locations or their stock are still on the way
  const isLoading =
    locationsLoading || results.some((result) => result.isLoading);
  // true when the stock of a location could not be loaded (and we have nothing to show)
  const isError = results.some((result) => result.isError && !result.data);
  // ask again for the locations that failed
  const refetch = () =>
    results.forEach((result) => {
      if (result.isError) result.refetch();
    });

  return { stock, lowLevel, isLoading, isError, refetch };
}
