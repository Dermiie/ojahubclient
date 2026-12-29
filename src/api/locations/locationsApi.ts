import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { api, type ApiSuccess } from '../api';
import type { Location, LocationInput } from '../onboarding/onboarding';
import type { StockLocation } from '@/features/products/types';

export type { Location, LocationInput };

interface CreateLocationResult {
  location: Location;
}

// the stock summary the server gives for each location
export interface LocationStock {
  productCount: number;
  totalUnits: number;
  lowStockCount: number;
}

// one location as the server sends it
export interface ApiLocation {
  _id: string;
  name: string;
  type: 'shop' | 'warehouse';
  address: string;
  isDefault: boolean;
  isActive: boolean;
  stock: LocationStock;
}

// how the server describes the stock of one product at a location
export type StockStatus =
  | 'out_of_stock'
  | 'low_stock'
  | 'getting_low'
  | 'in_stock';

// one product stocked at a location
export interface LocationItem {
  productId: string;
  name: string;
  unit: string;
  imageUrl: string | null;
  quantity: number;
  lowStockThreshold: number;
  gettingLowThreshold: number;
  status: StockStatus;
}

export interface LocationPagination {
  totalItems: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

// what we can ask the list for, all optional
export interface LocationsParams {
  type?: 'shop' | 'warehouse';
  isActive?: boolean;
}

// what we can ask one location for, all optional
export interface LocationDetailParams {
  page?: number;
  limit?: number;
}

// one location with the products stocked there
export interface LocationDetail {
  location: ApiLocation;
  items: LocationItem[];
  pagination: LocationPagination;
}

// the full answers
type LocationsResponse = ApiSuccess<{ locations: ApiLocation[] }>;
type LocationResponse = ApiSuccess<LocationDetail>;

// ---------- Request functions ----------

export async function createLocation(input: LocationInput): Promise<Location> {
  const { data } = await api.post<ApiSuccess<CreateLocationResult>>(
    '/api/locations',
    input,
  );
  return data.body.location;
}

// the list of locations, the default one comes first
export async function getLocations(
  params: LocationsParams = {},
): Promise<ApiLocation[]> {
  const { data } = await api.get<LocationsResponse>('/api/locations', {
    params,
  });
  return data.body.locations;
}

// one location with its products and their stock
export async function getLocation(
  locationId: string,
  params: LocationDetailParams = {},
): Promise<LocationDetail> {
  const { data } = await api.get<LocationResponse>(
    `/api/locations/${locationId}`,
    { params },
  );
  return data.body;
}

// ---------- Query keys and hooks ----------

// names the saved answers, so the app can remember and refresh them
export const locationKeys = {
  all: ['locations'] as const,
  list: (params: LocationsParams) => ['locations', 'list', params] as const,
  detail: (locationId: string, params: LocationDetailParams) =>
    ['locations', 'detail', locationId, params] as const,
};

export function useCreateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLocation,
    // Any cached location lists are now out of date, so they refetch next time
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: locationKeys.all }),
  });
}

// for the location dropdown and the table columns
export const useLocations = (params: LocationsParams = {}) =>
  useQuery({
    queryKey: locationKeys.list(params),
    queryFn: () => getLocations(params),
  });

// for one location's products, it waits until there is an id
export const useLocationDetail = (
  locationId?: string,
  params: LocationDetailParams = {},
) =>
  useQuery({
    queryKey: locationKeys.detail(locationId ?? '', params),
    queryFn: () => getLocation(locationId as string, params),
    enabled: Boolean(locationId),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === locationId ? previous : undefined,
  });

// ---------- Locations in the shape the Products screens use ----------

// the server has one name only, so the short name is the same for now
export function toStockLocation(location: ApiLocation): StockLocation {
  return {
    id: location._id,
    name: location.name,
    shortName: location.name,
  };
}

// the active locations, for the dropdown and the table columns
export const useStockLocations = () =>
  useQuery({
    queryKey: locationKeys.list({}),
    queryFn: () => getLocations(),
    select: (locations) =>
      locations.filter((location) => location.isActive).map(toStockLocation),
  });
