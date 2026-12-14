import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, type ApiSuccess } from '../api';
import type { Location, LocationInput } from '../onboarding/onboarding';

export type { Location, LocationInput };

interface CreateLocationResult {
  location: Location;
}

export const locationKeys = {
  all: ['locations'] as const,
};

// ---------- Request functions ----------

export async function createLocation(input: LocationInput): Promise<Location> {
  const { data } = await api.post<ApiSuccess<CreateLocationResult>>(
    '/api/locations',
    input,
  );
  return data.body.location;
}

// ---------- Mutation hooks ----------

export function useCreateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLocation,
    // Any cached location lists are now out of date, so they refetch next time
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: locationKeys.all }),
  });
}
