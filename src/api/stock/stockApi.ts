// Everything for talking to the stock API lives in this file.
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ApiSuccess } from "@/api/api";
import { productKeys } from "@/api/products/productsApi";
import { locationKeys } from "@/api/locations/locationsApi";
import type { StockStatus } from "@/api/locations/locationsApi";

// ---------- Types (from the Stock API doc) ----------

// the three tabs: new stock, fix count, damaged
export type StockAdjustType = "new_stock" | "count_correction" | "damaged";

// what happened to damaged stock, only sent for the damaged type
export type DamagedReason = "damaged" | "stolen" | "expired" | "other";

// what we send to the server
export interface AdjustStockInput {
  productId: string;
  locationId: string;
  type: StockAdjustType;
  // new stock: how many arrived, fix count: the number counted, damaged: how many were lost
  quantity: number;
  // only for damaged
  reason?: DamagedReason;
  // optional, up to 300 characters
  note?: string;
}

// what the server answers
export interface AdjustStockResult {
  // the server's own words, e.g. "Stock added"
  message: string;
  // false only when a count matched the stock that was already there
  changed: boolean;
  movementId: string | null;
  product: { _id: string; name: string; unit: string };
  location: { _id: string; name: string };
  type: StockAdjustType;
  // the "15 -> 55" preview: the stock before, the difference and the stock now
  previousQuantity: number;
  quantityChange: number;
  quantity: number;
  status: StockStatus;
  lowStockThreshold: number;
  gettingLowThreshold: number;
}

// ---------- Request function ----------

// add stock, fix a count, or remove damaged stock, for one product at one location
export async function adjustStock(
  input: AdjustStockInput,
): Promise<AdjustStockResult> {
  const { data } = await api.post<
    ApiSuccess<Omit<AdjustStockResult, "message">>
  >("/api/stock/adjust", input);
  return { message: data.message, ...data.body };
}

// ---------- Hook ----------

// for the Add or adjust stock page, it refreshes the products and the locations when it is done
export const useAdjustStock = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adjustStock,
    onSuccess: () => {
      // the stock numbers live in both, so both are refreshed
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: locationKeys.all });
    },
  });
};
