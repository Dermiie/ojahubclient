import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, FriendlyError, parseApiError, type ApiSuccess } from '@/api/api';
import {
  getLocation,
  getLocations,
  locationKeys as sharedLocationKeys,
  type ApiLocation,
} from '@/api/locations/locationsApi';
import { toast } from '@/lib/toast';

// ---------- Types the screens use ----------

// "pending" is our name for the server's "requested" (nothing has left yet)
export type TransferStatus = 'pending' | 'in_transit' | 'received';

export interface TransferItem {
  productId?: string;
  name: string;
  quantity: number;
  arrivedQuantity?: number;
  unit?: string; // e.g. "bundle" or "yard"
  imageUrl?: string;
}

export interface Transfer {
  id: string;
  code: string; // e.g. "TRF-0022"
  createdAt: string;
  from: string;
  to: string;
  fromId?: string;
  toId?: string;
  // Only filled on the details page. The list only sends the two counts below.
  items: TransferItem[];
  itemsCount: number; // how many different products
  totalUnits: number; // all quantities added up
  status: TransferStatus;
  notes?: string;
  // Used by the details page timeline
  requestedAt: string;
  requestedBy: string;
  sentAt?: string;
  sentBy?: string;
  receivedAt?: string;
  receivedBy?: string;
  // Only on a transfer just created with "Send now", when sending failed
  sendError?: string;
}

export const DEFAULT_UNIT = 'bundles';

export type LocationKind = 'warehouse' | 'main_shop' | 'shop';

export interface StockLocation {
  id: string;
  name: string;
  kind: LocationKind;
  itemCount: number; // total units held there
}

export interface LocationProduct {
  id: string;
  name: string;
  unit?: string;
  available: number; // how many are at this location right now
  imageUrl?: string;
}

export interface CreateTransferInput {
  fromId: string;
  toId: string;
  items: { productId: string; quantity: number }[];
  sendNow: boolean;
  notes?: string;
}

// ---------- Types the server sends (from the Stock transfers API doc) ----------

type ApiTransferStatus = 'requested' | 'in_transit' | 'received' | 'cancelled';

interface ApiPlace {
  _id: string;
  name: string;
}

interface ApiPerson {
  _id: string;
  name: string;
}

// one transfer in the list
interface ApiTransferSummary {
  _id: string;
  reference: string | null; // older transfers have none
  status: ApiTransferStatus;
  statusLabel: string;
  source: ApiPlace;
  destination: ApiPlace;
  itemsCount: number;
  totalUnits: number;
  notes: string | null;
  createdAt: string;
  dispatchedAt: string | null;
  receivedAt: string | null;
  cancelledAt: string | null;
}

// one transfer on the details route: the summary plus its items and timeline
interface ApiTransferDetail extends ApiTransferSummary {
  items: {
    productId: string;
    name: string | null; // null only if the product record no longer exists
    unit: string | null;
    imageUrl: string | null;
    quantity: number;
  }[];
  requestedBy: ApiPerson | null;
  progress: {
    key: 'requested' | 'on_the_way' | 'received';
    label: string;
    done: boolean;
    at: string | null;
    by: ApiPerson | null;
  }[];
  actions: { canDispatch: boolean; canCancel: boolean; canReceive: boolean };
}

// create, dispatch, receive and cancel answer with the raw saved record
interface ApiTransferRecord {
  _id: string;
  reference: string | null;
  status: ApiTransferStatus;
}

type TransfersResponse = ApiSuccess<{
  counts: Record<ApiTransferStatus, number>;
  transfers: ApiTransferSummary[];
  pagination: {
    totalItems: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}>;
type TransferResponse = ApiSuccess<{ transfer: ApiTransferDetail }>;
type TransferRecordResponse = ApiSuccess<ApiTransferRecord>;

export interface IncomingTransfer {
  id: string;
  reference: string | null; // older transfers have none
  fromName: string;
  totalUnits: number;
}

interface ApiInTransitTransfer {
  _id: string;
  reference: string | null;
  source: { _id: string; name: string };
  destination: { _id: string; name: string };
  totalUnits: number;
}

type InTransitResponse = ApiSuccess<{ transfers: ApiInTransitTransfer[] }>;

// ---------- The translators ----------

function toStatus(status: ApiTransferStatus): TransferStatus {
  if (status === 'requested') return 'pending';
  if (status === 'in_transit') return 'in_transit';
  return 'received';
}

// "TRF-0004", or a short code from the id for older transfers that have none
function toCode(id: string, reference: string | null): string {
  return reference ?? `TRF-${id.slice(-4).toUpperCase()}`;
}

// a transfer from the list: no items, only the two counts
function toTransfer(item: ApiTransferSummary): Transfer {
  return {
    id: item._id,
    code: toCode(item._id, item.reference),
    // the cards show when it was sent, or when it was saved if not sent yet
    createdAt: item.dispatchedAt ?? item.createdAt,
    from: item.source.name,
    to: item.destination.name,
    fromId: item.source._id,
    toId: item.destination._id,
    items: [],
    itemsCount: item.itemsCount,
    totalUnits: item.totalUnits,
    status: toStatus(item.status),
    notes: item.notes ?? undefined,
    requestedAt: item.createdAt,
    requestedBy: '',
    sentAt: item.dispatchedAt ?? undefined,
    receivedAt: item.receivedAt ?? undefined,
  };
}

// a transfer from the details route: everything, including who did each step
function toTransferDetail(item: ApiTransferDetail): Transfer {
  const step = (key: string) => item.progress.find((p) => p.key === key);
  const isReceived = item.status === 'received';

  return {
    ...toTransfer(item),
    items: item.items.map((line) => ({
      productId: line.productId,
      name: line.name ?? 'Deleted product',
      quantity: line.quantity,
      // the server always credits the full amount that was sent
      arrivedQuantity: isReceived ? line.quantity : undefined,
      unit: line.unit ?? undefined,
      imageUrl: line.imageUrl ?? undefined,
    })),
    requestedBy: item.requestedBy?.name ?? 'you',
    sentBy: step('on_the_way')?.by?.name,
    receivedBy: step('received')?.by?.name,
  };
}

function toStockLocation(location: ApiLocation): StockLocation {
  return {
    id: location._id,
    name: location.name,
    // the default location is the "main shop"
    kind: location.isDefault
      ? 'main_shop'
      : location.type === 'warehouse'
        ? 'warehouse'
        : 'shop',
    itemCount: location.stock.totalUnits,
  };
}

// ---------- Request functions ----------

const PAGE_SIZE = 100; // the most the server sends at once
const MAX_PAGES = 10; // safety stop: up to 1,000 transfers on the board

// every transfer for the board, newest first. Cancelled ones are left out:
// the board has no column for them.
export async function fetchTransfers(): Promise<Transfer[]> {
  const transfers: ApiTransferSummary[] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data } = await api.get<TransfersResponse>('/api/stock-transfers', {
      params: { page, limit: PAGE_SIZE },
    });
    transfers.push(...data.body.transfers);
    if (page >= data.body.pagination.totalPages) break;
  }

  return transfers
    .filter((item) => item.status !== 'cancelled')
    .map(toTransfer);
}

export async function fetchTransfer(id: string): Promise<Transfer> {
  const { data } = await api.get<TransferResponse>(
    `/api/stock-transfers/${id}`,
  );
  return toTransferDetail(data.body.transfer);
}

// "Mark as sent": takes the stock out of the origin
export async function markTransferSent(id: string): Promise<void> {
  await api.post<TransferRecordResponse>(`/api/stock-transfers/${id}/dispatch`);
}

// "Confirm received": adds the full sent amount to the destination
export async function confirmTransferReceived(
  id: string,
  arrived?: Record<string, number>, // typed-in amounts, from "Different amount arrived"
): Promise<void> {
  if (arrived) {
    // The server can't record a different amount yet: only go ahead if nothing changed
    const transfer = await fetchTransfer(id);
    const changed = transfer.items.some(
      (item) =>
        (arrived[item.productId ?? item.name] ?? item.quantity) !==
        item.quantity,
    );
    if (changed) {
      throw new FriendlyError(
        "Recording a different amount isn't available yet. Confirm the full amount, or keep the transfer in transit for now.",
      );
    }
  }

  await api.post<TransferRecordResponse>(`/api/stock-transfers/${id}/receive`);
}

// "Cancel transfer": only while it is pending, so no stock has moved
export async function cancelTransfer(id: string): Promise<void> {
  await api.post<TransferRecordResponse>(`/api/stock-transfers/${id}/cancel`);
}

export async function getIncomingTransfers(
  locationId: string,
): Promise<IncomingTransfer[]> {
  const { data } = await api.get<InTransitResponse>('/api/stock-transfers', {
    params: { status: 'in_transit', limit: 100 },
  });
  return data.body.transfers
    .filter((transfer) => transfer.destination._id === locationId)
    .map((transfer) => ({
      id: transfer._id,
      reference: transfer.reference,
      fromName: transfer.source.name,
      totalUnits: transfer.totalUnits,
    }));
}

// the locations to move stock between (active ones only)
export async function fetchLocations(): Promise<StockLocation[]> {
  const locations = await getLocations({ isActive: true });
  return locations.map(toStockLocation);
}

// the products held at one location, with how many are there
export async function fetchLocationProducts(
  locationId: string,
): Promise<LocationProduct[]> {
  const products: LocationProduct[] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const { items, pagination } = await getLocation(locationId, {
      page,
      limit: PAGE_SIZE,
    });
    products.push(
      ...items.map((item) => ({
        id: item.productId,
        name: item.name,
        unit: item.unit,
        available: item.quantity,
        imageUrl: item.imageUrl ?? undefined,
      })),
    );
    if (page >= pagination.totalPages) break;
  }

  return products;
}

// "Save for later" or "Send now". Send now = create, then dispatch.
export async function createTransfer(
  input: CreateTransferInput,
): Promise<Transfer> {
  const { data } = await api.post<TransferRecordResponse>(
    '/api/stock-transfers',
    {
      sourceLocationId: input.fromId,
      destinationLocationId: input.toId,
      items: input.items,
      notes: input.notes?.trim() || undefined,
    },
  );
  const id = data.body._id;

  // The transfer now exists. If sending fails (e.g. not enough stock), keep it
  // as pending and say why, instead of failing: a retry would create it twice.
  let sendError: string | undefined;
  if (input.sendNow) {
    try {
      await markTransferSent(id);
    } catch (err) {
      sendError = parseApiError(err).message;
    }
  }

  // The create answer has no names, so load the full transfer
  try {
    return { ...(await fetchTransfer(id)), sendError };
  } catch {
    // Saved, but the details didn't load: enough to open the details page
    return {
      id,
      code: toCode(id, data.body.reference),
      createdAt: new Date().toISOString(),
      from: '',
      to: '',
      fromId: input.fromId,
      toId: input.toId,
      items: [],
      itemsCount: input.items.length,
      totalUnits: input.items.reduce((sum, item) => sum + item.quantity, 0),
      status: toStatus(data.body.status),
      requestedAt: new Date().toISOString(),
      requestedBy: 'you',
      sendError,
    };
  }
}

// The server has no "edit transfer" route yet
export async function updateTransfer(): Promise<Transfer> {
  throw new FriendlyError(
    "Editing a transfer isn't available yet. Cancel this one and create a new transfer instead.",
  );
}

// ---------- Hooks ----------

export const transferKeys = {
  all: ['transfers'] as const,
  detail: (id: string) => ['transfers', id] as const,
};

// Locations live under the shared "locations" key, so changes elsewhere refresh them too
const transferLocationKeys = {
  list: ['locations', 'transfer-picker'] as const,
  products: (id: string) => ['locations', 'transfer-products', id] as const,
};

export function useTransfers() {
  return useQuery({
    queryKey: transferKeys.all,
    queryFn: fetchTransfers,
  });
}

export function useTransfer(id: string | undefined) {
  return useQuery({
    queryKey: transferKeys.detail(id ?? ''),
    queryFn: () => fetchTransfer(id as string),
    enabled: Boolean(id),
    retry: false,
  });
}

export function useLocations() {
  return useQuery({
    queryKey: transferLocationKeys.list,
    queryFn: fetchLocations,
  });
}

export function useLocationProducts(locationId: string | null) {
  return useQuery({
    queryKey: transferLocationKeys.products(locationId ?? ''),
    queryFn: () => fetchLocationProducts(locationId as string),
    enabled: Boolean(locationId),
  });
}

// After any change: reload the transfers, and the locations' stock (it moved)
function useRefreshAfterChange() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: transferKeys.all }),
      queryClient.invalidateQueries({ queryKey: sharedLocationKeys.all }),
    ]);
}

function useTransferMutation<TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>,
) {
  const refresh = useRefreshAfterChange();
  return useMutation({ mutationFn, onSuccess: refresh });
}

export function useCreateTransfer() {
  const refresh = useRefreshAfterChange();
  return useMutation({
    mutationFn: createTransfer,
    onSuccess: (transfer) => {
      // "Send now" saved the transfer but could not send it
      if (transfer.sendError) {
        toast.warning(`${transfer.code} was saved but not sent`, {
          description: transfer.sendError,
          duration: 8000,
        });
      }
      return refresh();
    },
  });
}

// the board's "Confirm received" button (full amount)
export function useConfirmTransferReceived() {
  return useTransferMutation((id: string) => confirmTransferReceived(id));
}

// "Confirm all received" (no amounts) or "Different amount arrived" (with amounts)
export function useReceiveTransfer() {
  return useTransferMutation(
    ({ id, arrived }: { id: string; arrived?: Record<string, number> }) =>
      confirmTransferReceived(id, arrived),
  );
}

export function useMarkTransferSent() {
  return useTransferMutation((id: string) => markTransferSent(id));
}

export function useCancelTransfer() {
  return useTransferMutation((id: string) => cancelTransfer(id));
}

// Keeps the same call shape as before ({ id, input }), so the edit page still compiles
export function useUpdateTransfer() {
  return useTransferMutation<
    { id: string; input: CreateTransferInput },
    Transfer
  >(() => updateTransfer());
}

export const useIncomingTransfers = (locationId?: string) =>
  useQuery({
    // under "transfers", so it refreshes whenever a transfer changes
    queryKey: ['transfers', 'incoming', locationId ?? ''],
    queryFn: () => getIncomingTransfers(locationId as string),
    enabled: Boolean(locationId),
  });
