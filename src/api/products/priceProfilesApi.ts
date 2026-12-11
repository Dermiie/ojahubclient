// Gets the price profiles (Retail, Semi-wholesale, Bulk importer) from the server.
import { queryOptions, useQuery } from "@tanstack/react-query";
import { api, type ApiSuccess } from "@/api/api";

// one price profile as the server sends it
export interface PriceProfile {
  _id: string;
  businessId: string;
  code: string;
  name: string;
  description?: string;
  defaultDiscountPercentage: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

type PriceProfilesResponse = ApiSuccess<{ profiles: PriceProfile[] }>;

// ask the server for the profiles
export async function getPriceProfiles(): Promise<PriceProfile[]> {
  const { data } = await api.get<PriceProfilesResponse>("/api/price-profiles");
  return data.body.profiles;
}

export const priceProfileKeys = {
  all: ["price-profiles"] as const,
};

export const priceProfilesQueryOptions = () =>
  queryOptions({
    queryKey: priceProfileKeys.all,
    queryFn: getPriceProfiles,
  });

// for any page that needs the profiles
export const usePriceProfiles = () => useQuery(priceProfilesQueryOptions());
