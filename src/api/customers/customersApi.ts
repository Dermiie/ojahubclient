import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type ApiSuccess } from '@/api/api';
import type { CustomerHistoryItem } from '@/features/customers/types/customer';

// ---------- Domain types ----------

export type PriceProfile = 'Retail' | 'Semi-wholesale' | 'Bulk importer';

export type CustomerFilter =
  | 'all'
  | 'owing'
  | 'bulk-importer'
  | 'semi-wholesale'
  | 'retail';

/** What the list + summary expect */
export interface CustomerListItem {
  id: string;
  name: string;
  phone?: string;
  priceProfile: PriceProfile;
  balance: number; // naira (positive = owes you)
  lastBought?: string;
  boughtThisYear?: number;
  invoiceCount?: number;
  createdAt: string;
}

export interface CustomerSummary {
  totalOwed: number;
  owingCount: number;
  customersAddedThisWeek: number;
  byPriceProfile: {
    Retail: number;
    'Semi-wholesale': number;
    'Bulk importer': number;
  };
}

export interface CustomersListResult {
  customers: CustomerListItem[];
  summary: CustomerSummary;
  page: number;
  pageSize: number;
  total: number;
}

export interface CustomerDetail extends CustomerListItem {
  notes?: string;
  history?: CustomerHistoryItem[];
  invoices?: unknown[];
}

export interface CustomerWriteInput {
  name: string;
  phone?: string;
  priceProfile: PriceProfile;
}

export interface ListCustomersParams {
  search?: string;
  filter?: CustomerFilter;
  page?: number;
  pageSize?: number;
}

// ---------- Raw API shapes (typed so .customer is valid) ----------
interface CustomerApiRaw {
  id?: string;
  _id?: string;
  name: string;
  phone?: string;
  priceProfile?: string;
  price_profile?: string;
  tier?: string;
  balance?: number;
  amountOwed?: number;
  totalOwedKobo?: number;
  lastBought?: string;
  last_bought?: string;
  boughtThisYear?: number;
  bought_this_year?: number;
  invoiceCount?: number;
  invoice_count?: number;
  createdAt?: string;
  created_at?: string;
  notes?: string;
  history?: CustomerDetail['history'];
  invoices?: unknown[];
  buyerType?: string;
}

interface CustomerEnvelope {
  customer: CustomerApiRaw;
}

interface CustomersListBody {
  customers?: CustomerApiRaw[];
  items?: CustomerApiRaw[];
  data?: CustomerApiRaw[];
  summary?: CustomerSummary;
  page?: number;
  pageSize?: number;
  total?: number;
  pagination?: { total: number; page: number; limit: number };
}

// shape of GET /api/customers/:customerId
interface CustomerDetailBody {
  customer: CustomerApiRaw;
  invoices?: unknown[];
  summary?: {
    totalInvoices: number;
    outstandingInvoices: number;
    totalOutstandingKobo: number;
  };
}

// ---------- Query keys ----------
export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params: ListCustomersParams) =>
    [...customerKeys.lists(), params] as const,
  details: () => [...customerKeys.all, 'detail'] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
};

// the backend's names for price profiles
const BUYER_TYPES: Record<PriceProfile, string> = {
  Retail: 'retail',
  'Semi-wholesale': 'semi_wholesale',
  'Bulk importer': 'bulk_importer',
};

// ---------- Mappers ----------
function mapPriceProfile(raw: string): PriceProfile {
  const v = raw.toLowerCase().replace(/[_-]/g, ' ');
  if (v.includes('bulk')) return 'Bulk importer';
  if (v.includes('semi')) return 'Semi-wholesale';
  return 'Retail';
}

function mapListItem(raw: CustomerApiRaw): CustomerListItem {
  return {
    id: String(raw.id ?? raw._id),
    name: raw.name,
    phone: raw.phone ?? undefined,
    // Read buyerType first
    priceProfile: mapPriceProfile(
      String(
        raw.buyerType ??
          raw.priceProfile ??
          raw.price_profile ??
          raw.tier ??
          'Retail',
      ),
    ),
    // Convert kobo to naira
    balance:
      raw.totalOwedKobo !== undefined
        ? raw.totalOwedKobo / 100
        : Number(raw.balance ?? raw.amountOwed ?? 0),
    lastBought: raw.lastBought ?? raw.last_bought,
    boughtThisYear: raw.boughtThisYear ?? raw.bought_this_year,
    invoiceCount: raw.invoiceCount ?? raw.invoice_count,
    // don't invent a date when the backend sends none
    createdAt: raw.createdAt ?? raw.created_at ?? '',
  };
}

function unwrapCustomer(
  body: CustomerEnvelope | CustomerApiRaw,
): CustomerApiRaw {
  if (body && typeof body === 'object' && 'customer' in body) {
    return body.customer;
  }
  return body;
}

// ---------- Requests ----------
export async function listCustomers(
  params: ListCustomersParams = {},
): Promise<CustomersListResult> {
  const { data } = await api.get<
    ApiSuccess<CustomersListBody | CustomerApiRaw[]>
  >('/api/customers', {
    params: {
      search: params.search || undefined,
      filter: params.filter === 'all' ? undefined : params.filter,
      page: params.page ?? 1,
      limit: params.pageSize ?? 20,
    },
  });

  const body = data.body;
  const rows: CustomerApiRaw[] = Array.isArray(body)
    ? body
    : (body.customers ?? body.items ?? body.data ?? []);

  const list = rows.map(mapListItem);

  const summary: CustomerSummary =
    !Array.isArray(body) && body.summary
      ? body.summary
      : {
          totalOwed: list.reduce((s, c) => s + Math.max(0, c.balance), 0),
          owingCount: list.filter((c) => c.balance > 0).length,
          customersAddedThisWeek: 0,
          byPriceProfile: {
            Retail: list.filter((c) => c.priceProfile === 'Retail').length,
            'Semi-wholesale': list.filter(
              (c) => c.priceProfile === 'Semi-wholesale',
            ).length,
            'Bulk importer': list.filter(
              (c) => c.priceProfile === 'Bulk importer',
            ).length,
          },
        };

  return {
    customers: list,
    summary, // Paging details are under body.pagination
    page: !Array.isArray(body) ? (body.pagination?.page ?? 1) : 1,
    pageSize: !Array.isArray(body)
      ? (body.pagination?.limit ?? params.pageSize ?? 20)
      : (params.pageSize ?? 20),
    total: !Array.isArray(body)
      ? (body.pagination?.total ?? list.length)
      : list.length,
  };
}

// Read the balance and invoice count from body.summary
export async function getCustomer(id: string): Promise<CustomerDetail> {
  const { data } = await api.get<ApiSuccess<CustomerDetailBody>>(
    `/api/customers/${id}`,
  );

  const { customer, invoices, summary } = data.body;

  return {
    ...mapListItem(customer),
    balance: (summary?.totalOutstandingKobo ?? 0) / 100,
    invoiceCount: summary?.totalInvoices ?? 0,
    notes: customer.notes,
    history: customer.history ?? [],
    invoices: invoices ?? [],
  };
}

export async function createCustomer(
  input: CustomerWriteInput,
): Promise<CustomerListItem> {
  const { data } = await api.post<
    ApiSuccess<CustomerEnvelope | CustomerApiRaw>
  >('/api/customers', {
    name: input.name,
    phone: input.phone,
    // Backend expects buyerType
    buyerType: BUYER_TYPES[input.priceProfile],
  });

  return mapListItem(unwrapCustomer(data.body));
}

export async function updateCustomer(
  id: string,
  input: Partial<CustomerWriteInput>,
): Promise<CustomerListItem> {
  const { priceProfile, ...rest } = input;
  const { data } = await api.patch<
    ApiSuccess<CustomerEnvelope | CustomerApiRaw>
  >(`/api/customers/${id}`, {
    ...rest,
    buyerType: priceProfile && BUYER_TYPES[priceProfile],
  });

  return mapListItem(unwrapCustomer(data.body));
}

export async function deleteCustomer(id: string): Promise<void> {
  // Also send the ID in the body, to satisfy backend validation
  await api.delete(`/api/customers/${id}`, { data: { customerId: id } });
}

// ---------- Hooks ----------
export function useCustomers(params: ListCustomersParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => listCustomers(params),
    placeholderData: (prev) => prev,
  });
}

export function useCustomer(id: string | undefined) {
  return useQuery({
    queryKey: customerKeys.detail(id ?? ''),
    queryFn: () => getCustomer(id!),
    enabled: Boolean(id),
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<CustomerWriteInput>;
    }) => updateCustomer(id, input),
    onSuccess: (customer) => {
      void qc.invalidateQueries({ queryKey: customerKeys.lists() });
      void qc.invalidateQueries({
        queryKey: customerKeys.detail(customer.id),
      });
    },
  });
}

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteCustomer,
    onSuccess: (_void, id) => {
      void qc.invalidateQueries({ queryKey: customerKeys.lists() });
      qc.removeQueries({ queryKey: customerKeys.detail(id) });
    },
  });
}

// ---------- For invoices: customers exactly as the server sends them ----------
// The Customers page above works with UI-shaped rows (id, label, naira).
// An invoice needs the raw fields: _id, priceProfileId, buyerType and the
// balance in kobo. So these live here separately, and the two don't mix.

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

export interface CustomerOptionsParams {
  search?: string;
  limit?: number;
}

export interface CustomerOptionInput {
  name: string;
  phone: string;
  buyerType: BuyerType;
}

export async function getCustomerOptions(
  params: CustomerOptionsParams = {},
): Promise<ApiCustomerListItem[]> {
  const { data } = await api.get<
    ApiSuccess<{ customers: ApiCustomerListItem[] }>
  >('/api/customers', {
    // leave out an empty search, so the server doesn't filter by ""
    params: { search: params.search?.trim() || undefined, limit: params.limit },
  });
  return data.body.customers;
}

export async function createCustomerOption(
  input: CustomerOptionInput,
): Promise<ApiCustomer> {
  const { data } = await api.post<ApiSuccess<{ customer: ApiCustomer }>>(
    '/api/customers',
    input,
  );
  return data.body.customer;
}

// the customer picker on New invoice
export const useCustomerOptions = (params: CustomerOptionsParams = {}) =>
  useQuery({
    queryKey: [...customerKeys.all, 'options', params] as const,
    queryFn: () => getCustomerOptions(params),
    placeholderData: (prev) => prev,
  });

// "New customer" inside the picker
export function useCreateCustomerOption() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCustomerOption,
    // refresh the Customers page and the picker
    onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.all }),
  });
}
