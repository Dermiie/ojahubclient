import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, type ApiSuccess } from '@/api/api';

// ---------- What the server sends ----------

export type BuyerType = 'retail' | 'semi_wholesale' | 'bulk_importer';

export const BUYER_TYPE_LABELS: Record<BuyerType, string> = {
  retail: 'Retail',
  semi_wholesale: 'Semi-wholesale',
  bulk_importer: 'Bulk importer',
};

// one customer as the server stores it
export interface ApiCustomer {
  _id: string;
  businessId: string;
  name: string;
  phone: string;
  buyerType: BuyerType;
  priceProfileId: string | null;
  createdAt: string;
  updatedAt: string;
}

// the list adds three worked-out fields to each customer
export interface ApiCustomerListItem extends ApiCustomer {
  priceProfileName: string;
  lastBought: string | null;
  totalOwedKobo: number;
}

export interface CustomersSummary {
  totalCustomers: number;
  totalOwedKobo: number;
  customersByPriceProfile: {
    priceProfileId: string; // '' for "Unassigned"
    priceProfileName: string;
    code: string;
    customerCount: number;
  }[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// only the invoice fields the customer screen shows
export interface CustomerInvoice {
  _id: string;
  invoiceReference: string;
  items: { productName: string; quantity: number; lineTotalKobo: number }[];
  amountKobo: number;
  amountPaidKobo: number;
  outstandingKobo: number;
  status: 'draft' | 'open';
  paymentStatus: 'unpaid' | 'partially_paid' | 'paid';
  saleType: 'standard' | 'credit';
  createdAt: string;
}

export interface CustomersList {
  customers: ApiCustomerListItem[];
  summary: CustomersSummary;
  pagination: Pagination;
}

export interface CustomerDetail {
  customer: ApiCustomer;
  invoices: CustomerInvoice[];
  summary: {
    totalInvoices: number;
    outstandingInvoices: number;
    totalOutstandingKobo: number;
  };
  pagination: Pagination;
}

// ---------- What we send ----------

export type CustomersFilter = 'all' | 'owing' | 'bulk' | 'semi_wholesale';

export interface CustomersParams {
  page?: number;
  limit?: number;
  search?: string;
  filter?: CustomersFilter;
}

export interface CustomerDetailParams {
  page?: number;
  limit?: number;
}

export interface CustomerInput {
  name: string;
  phone: string;
  buyerType: BuyerType;
}

// ---------- Request functions ----------

export async function getCustomers(
  params: CustomersParams = {},
): Promise<CustomersList> {
  // leave out an empty search, so the server doesn't filter by ""
  const search = params.search?.trim() || undefined;
  const { data } = await api.get<ApiSuccess<CustomersList>>('/api/customers', {
    params: { ...params, search },
  });
  return data.body;
}

export async function getCustomer(
  customerId: string,
  params: CustomerDetailParams = {},
): Promise<CustomerDetail> {
  const { data } = await api.get<ApiSuccess<CustomerDetail>>(
    `/api/customers/${customerId}`,
    { params },
  );
  return data.body;
}

export async function createCustomer(
  input: CustomerInput,
): Promise<ApiCustomer> {
  const { data } = await api.post<ApiSuccess<{ customer: ApiCustomer }>>(
    '/api/customers',
    input,
  );
  return data.body.customer;
}

export async function updateCustomer({
  customerId,
  changes,
}: {
  customerId: string;
  changes: Partial<CustomerInput>;
}): Promise<ApiCustomer> {
  const { data } = await api.patch<ApiSuccess<{ customer: ApiCustomer }>>(
    `/api/customers/${customerId}`,
    changes,
  );
  return data.body.customer;
}

export async function deleteCustomer(customerId: string): Promise<void> {
  // TODO(backend): the route checks customerId in the body, not the URL.
  // Remove `data` once it uses validate(customerIdSchema, "params").
  await api.delete(`/api/customers/${customerId}`, { data: { customerId } });
}

// ---------- Query keys and hooks ----------

export const customerKeys = {
  all: ['customers'] as const,
  lists: ['customers', 'list'] as const,
  list: (params: CustomersParams) => ['customers', 'list', params] as const,
  detail: (customerId: string, params: CustomerDetailParams = {}) =>
    ['customers', 'detail', customerId, params] as const,
};

// for the Customers list; keeps the old page on screen while the next loads
export const useCustomers = (params: CustomersParams = {}) =>
  useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => getCustomers(params),
    placeholderData: keepPreviousData,
  });

// for one customer's page; waits until there is an id
export const useCustomer = (
  customerId?: string,
  params: CustomerDetailParams = {},
) =>
  useQuery({
    queryKey: customerKeys.detail(customerId ?? '', params),
    queryFn: () => getCustomer(customerId as string, params),
    enabled: Boolean(customerId),
  });

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCustomer,
    // a new customer changes the list and the summary cards
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: customerKeys.lists }),
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCustomer,
    onSuccess: (customer) => {
      // the details page shows the new values at once, with no refetch
      queryClient.setQueriesData<CustomerDetail>(
        { queryKey: ['customers', 'detail', customer._id] },
        (old) => (old ? { ...old, customer } : old),
      );
      // the list's profile name and counts may change: refetch it next time
      queryClient.invalidateQueries({
        queryKey: customerKeys.lists,
        refetchType: 'none',
      });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCustomer,
    onSuccess: (_result, customerId) => {
      queryClient.removeQueries({
        queryKey: ['customers', 'detail', customerId],
      });
      queryClient.invalidateQueries({ queryKey: customerKeys.lists });
    },
  });
}
