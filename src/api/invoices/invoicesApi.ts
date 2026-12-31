import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api, publicApi, type ApiSuccess } from '@/api/api';
import type { ApiCustomerListItem } from '../customers/customersApi';

export type InvoiceStatus = 'draft' | 'open';
export type InvoicePaymentStatus = 'unpaid' | 'partially_paid' | 'paid';
export type InvoiceSaleType = 'standard' | 'credit';

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPriceKobo: number;
  lineTotalKobo: number;
}

export interface InvoiceActivity {
  type:
    | 'created'
    | 'draft_saved'
    | 'draft_updated'
    | 'sent'
    | 'resent'
    | 'credit_booked'
    | 'reminder_sent'
    | 'payment_received'
    | 'payment_partially_received'
    | 'payment_completed';
  description: string;
  amountKobo?: number;
  createdAt: string;
}

export interface ApiInvoice {
  _id: string;
  businessId: string;
  traderUserId: string;
  invoiceReference: string;
  status: InvoiceStatus;
  paymentStatus: InvoicePaymentStatus;
  saleType: InvoiceSaleType;
  customerId: string;
  customerName: string;
  customerPhone: string;
  locationId: string;
  priceProfileId: string;
  items: InvoiceItem[];
  amountKobo: number;
  amountPaidKobo: number;
  outstandingKobo: number;
  currency: 'NGN';
  checkoutTokenExpiresAt?: string;
  sentAt?: string;
  activities: InvoiceActivity[];
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceLine {
  productId: string;
  name: string; // only for showing; the server works out the price
  qty: number;
}

// the customer fields an invoice needs (a list row, or a draft being edited)
export type InvoiceCustomer = Pick<
  ApiCustomerListItem,
  '_id' | 'name' | 'phone' | 'priceProfileId'
>;

// what goes to the Review screen in router state
export interface ReviewState {
  input: InvoiceInput;
  draftId?: string; // set when editing an existing draft
}

// create, send draft, resend and remind also return a fresh payment link
export interface SharedInvoice {
  invoice: ApiInvoice;
  checkoutToken: string;
  checkoutTokenExpiresAt: string;
  paymentLink: string;
  shareMessage: string;
}

export interface InvoiceReview {
  business: { name: string };
  customer: { customerId: string; name: string; phone: string };
  location: { locationId: string; name: string };
  priceProfile: { priceProfileId: string; name: string; code: string };
  items: (InvoiceItem & {
    availableQuantity: number;
    hasSufficientStock: boolean;
  })[];
  amountKobo: number;
  amountPaidKobo: number;
  outstandingKobo: number;
  currency: 'NGN';
  paymentStatus: InvoicePaymentStatus;
  hasInsufficientStock: boolean;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface InvoicesList {
  invoices: ApiInvoice[];
  pagination: Pagination;
}

interface CountAndAmount {
  count: number;
  amountKobo: number;
}

export interface InvoicesSummary {
  receivedToday: CountAndAmount;
  verifiedTransfers: CountAndAmount;
  cashAndPos: CountAndAmount;
}

// what the buyer sees from the payment link
export interface CheckoutInvoice {
  invoiceReference: string;
  customerName: string;
  items: Omit<InvoiceItem, 'productId'>[];
  amountKobo: number;
  amountPaidKobo: number;
  outstandingKobo: number;
  currency: 'NGN';
  paymentStatus: InvoicePaymentStatus;
  checkoutTokenExpiresAt: string;
}

// ---------- What we send ----------

export interface InvoiceInput {
  customerId: string;
  customerName: string;
  customerPhone: string;
  locationId: string;
  priceProfileId: string;
  items: { productId: string; quantity: number }[];
}

export type InvoicesFilter = 'all' | 'waiting' | 'part_paid' | 'paid' | 'owing';

export interface InvoicesParams {
  page?: number;
  limit?: number;
  search?: string;
  filter?: InvoicesFilter;
  status?: InvoiceStatus; // when set, the server ignores `filter`
}

// ---------- Labels for the screens ----------

export type InvoiceLabel =
  | 'Draft'
  | 'Booked down'
  | 'Waiting'
  | 'Part-paid'
  | 'Paid';

export function invoiceLabel(invoice: ApiInvoice): InvoiceLabel {
  if (invoice.status === 'draft') return 'Draft';
  if (invoice.paymentStatus === 'paid') return 'Paid';
  if (invoice.paymentStatus === 'partially_paid') return 'Part-paid';
  return invoice.saleType === 'credit' ? 'Booked down' : 'Waiting';
}

// "INV-3f9c2a1b-…" → "INV-3F9C2A1B"
export const shortReference = (reference: string) =>
  reference.slice(0, 12).toUpperCase();

// opens WhatsApp with the server's message; 0805… becomes 234805…
export function whatsAppUrl(phone: string, message: string) {
  const digits = phone.replace(/\D/g, '').replace(/^0/, '234');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

// turns the screen's choices into what the server wants
export function toInvoiceInput(
  customer: InvoiceCustomer,
  locationId: string,
  priceProfileId: string,
  lines: InvoiceLine[],
): InvoiceInput {
  return {
    customerId: customer._id,
    customerName: customer.name,
    customerPhone: customer.phone,
    locationId,
    priceProfileId,
    items: lines.map((line) => ({
      productId: line.productId,
      quantity: line.qty,
    })),
  };
}
// ---------- Request functions ----------
// On this branch `body` also repeats success and message; we only read the
// fields beside them.

export async function reviewInvoice(
  input: InvoiceInput,
): Promise<InvoiceReview> {
  const { data } = await api.post<ApiSuccess<{ review: InvoiceReview }>>(
    '/api/invoices/review',
    input,
  );
  return data.body.review;
}

export async function createInvoice(
  input: InvoiceInput,
): Promise<SharedInvoice> {
  const { data } = await api.post<ApiSuccess<SharedInvoice>>(
    '/api/invoices',
    input,
  );
  return data.body;
}

export async function saveDraft(input: InvoiceInput): Promise<ApiInvoice> {
  const { data } = await api.post<ApiSuccess<{ invoice: ApiInvoice }>>(
    '/api/invoices/drafts',
    input,
  );
  return data.body.invoice;
}

export async function updateDraft({
  invoiceId,
  input,
}: {
  invoiceId: string;
  input: InvoiceInput; // the whole invoice, not only the changes
}): Promise<ApiInvoice> {
  const { data } = await api.patch<ApiSuccess<{ invoice: ApiInvoice }>>(
    `/api/invoices/drafts/${invoiceId}`,
    input,
  );
  return data.body.invoice;
}

export async function sendDraft(invoiceId: string): Promise<SharedInvoice> {
  const { data } = await api.post<ApiSuccess<SharedInvoice>>(
    `/api/invoices/drafts/${invoiceId}/send`,
  );
  return data.body;
}

export async function bookDown(invoiceId: string): Promise<ApiInvoice> {
  const { data } = await api.post<ApiSuccess<{ invoice: ApiInvoice }>>(
    `/api/invoices/${invoiceId}/book-down`,
  );
  return data.body.invoice;
}

export async function resendInvoice(invoiceId: string): Promise<SharedInvoice> {
  const { data } = await api.post<ApiSuccess<SharedInvoice>>(
    `/api/invoices/${invoiceId}/resend`,
  );
  return data.body;
}

export async function remindCustomer(
  invoiceId: string,
): Promise<SharedInvoice> {
  const { data } = await api.post<ApiSuccess<SharedInvoice>>(
    `/api/invoices/${invoiceId}/remind`,
  );
  return data.body;
}

export async function getInvoices(
  params: InvoicesParams = {},
): Promise<InvoicesList> {
  const search = params.search?.trim() || undefined;
  const { data } = await api.get<ApiSuccess<InvoicesList>>('/api/invoices', {
    params: { ...params, search },
  });
  return data.body;
}

export async function getInvoicesSummary(): Promise<InvoicesSummary> {
  const { data } = await api.get<ApiSuccess<{ summary: InvoicesSummary }>>(
    '/api/invoices/summary',
  );
  return data.body.summary;
}

export async function getInvoice(invoiceId: string): Promise<ApiInvoice> {
  const { data } = await api.get<ApiSuccess<{ invoice: ApiInvoice }>>(
    `/api/invoices/${invoiceId}`,
  );
  return data.body.invoice;
}

// public: no session, so publicApi (a 401 must not open the trader login)
export async function getCheckout(token: string): Promise<CheckoutInvoice> {
  const { data } = await publicApi.get<
    ApiSuccess<{ invoice: { invoice: CheckoutInvoice } }>
  >(`/api/invoices/checkout/${token}`);
  // TODO(backend): the invoice is nested twice; read once when flattened
  return data.body.invoice.invoice;
}

// ---------- Query keys and hooks ----------

export const invoiceKeys = {
  all: ['invoices'] as const,
  lists: ['invoices', 'list'] as const,
  list: (params: InvoicesParams) => ['invoices', 'list', params] as const,
  summary: ['invoices', 'summary'] as const,
  detail: (invoiceId: string) => ['invoices', 'detail', invoiceId] as const,
  checkout: (token: string) => ['invoices', 'checkout', token] as const,
};

export const useInvoices = (params: InvoicesParams = {}) =>
  useQuery({
    queryKey: invoiceKeys.list(params),
    queryFn: () => getInvoices(params),
    placeholderData: keepPreviousData,
  });

export const useInvoicesSummary = () =>
  useQuery({ queryKey: invoiceKeys.summary, queryFn: getInvoicesSummary });

export const useInvoice = (invoiceId?: string) =>
  useQuery({
    queryKey: invoiceKeys.detail(invoiceId ?? ''),
    queryFn: () => getInvoice(invoiceId as string),
    enabled: Boolean(invoiceId),
  });

// the review is a POST that saves nothing; a query keeps one answer per input
export const useInvoiceReview = (input?: InvoiceInput) =>
  useQuery({
    queryKey: ['invoices', 'review', input],
    queryFn: () => reviewInvoice(input as InvoiceInput),
    enabled: Boolean(input && input.items.length > 0),
    staleTime: Infinity, // only a new input asks again (it counts as a write)
    retry: false,
  });

export const useCheckout = (token?: string) =>
  useQuery({
    queryKey: invoiceKeys.checkout(token ?? ''),
    queryFn: () => getCheckout(token as string),
    enabled: Boolean(token),
    retry: false,
  });

// After any change: put the new invoice in its details cache, and mark the
// lists (and the customer pages, whose balances change) as out of date.
function useAfterInvoiceChange() {
  const queryClient = useQueryClient();
  return (invoice: ApiInvoice) => {
    queryClient.setQueryData(invoiceKeys.detail(invoice._id), invoice);
    queryClient.invalidateQueries({ queryKey: invoiceKeys.lists });
    queryClient.invalidateQueries({ queryKey: ['customers'] });
  };
}

export function useCreateInvoice() {
  const done = useAfterInvoiceChange();
  return useMutation({
    mutationFn: createInvoice,
    onSuccess: (result) => done(result.invoice),
  });
}

export function useSaveDraft() {
  const done = useAfterInvoiceChange();
  return useMutation({ mutationFn: saveDraft, onSuccess: done });
}

export function useUpdateDraft() {
  const done = useAfterInvoiceChange();
  return useMutation({ mutationFn: updateDraft, onSuccess: done });
}

export function useSendDraft() {
  const done = useAfterInvoiceChange();
  return useMutation({
    mutationFn: sendDraft,
    onSuccess: (result) => done(result.invoice),
  });
}

export function useBookDown() {
  const done = useAfterInvoiceChange();
  return useMutation({ mutationFn: bookDown, onSuccess: done });
}

export function useResendInvoice() {
  const done = useAfterInvoiceChange();
  return useMutation({
    mutationFn: resendInvoice,
    onSuccess: (result) => done(result.invoice),
  });
}

export function useRemindCustomer() {
  const done = useAfterInvoiceChange();
  return useMutation({
    mutationFn: remindCustomer,
    onSuccess: (result) => done(result.invoice),
  });
}
