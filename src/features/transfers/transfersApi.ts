// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// // ---------- Types ----------
// // Adjust these to match the backend guide once the transfers endpoints exist.

// export type TransferStatus = "pending" | "in_transit" | "received";

// export interface TransferItem {
//   productId?: string;
//   name: string;
//   quantity: number; // amount sent
//   arrivedQuantity?: number; // amount confirmed as received
//   unit?: string; // e.g. "bundles" or "pieces"
//   imageUrl?: string;
// }

// export interface Transfer {
//   id: string;
//   code: string; // e.g. "TRF-0022"
//   createdAt: string; // ISO date string, the time shown on the list cards
//   from: string; // location name
//   to: string; // location name
//   fromId?: string;
//   toId?: string;
//   items: TransferItem[];
//   status: TransferStatus;
//   // Used by the details page timeline
//   requestedAt: string;
//   requestedBy: string;
//   sentAt?: string;
//   sentBy?: string;
//   receivedAt?: string;
//   receivedBy?: string;
// }

// // ---------- Locations and products (used by the Move stock page) ----------

// // Stock is counted in bundles. A product can carry its own unit later (see `unit` below).
// export const DEFAULT_UNIT = "bundles";

// export type LocationKind = "warehouse" | "main_shop" | "shop";

// export interface StockLocation {
//   id: string;
//   name: string;
//   kind: LocationKind;
//   itemCount: number;
// }

// export interface LocationProduct {
//   id: string;
//   name: string;
//   unit?: string; // e.g. "bundles" or "pieces"; a product may have none
//   available: number; // how many are at this location right now
//   imageUrl?: string;
// }

// export interface CreateTransferInput {
//   fromId: string;
//   toId: string;
//   items: { productId: string; quantity: number }[];
//   sendNow: boolean; // true = leaves now (in transit), false = saved as pending
// }

// // ---------- TEMPORARY sample data ----------
// // Remove this block (and the delay helper) when the real endpoints are ready.

// function daysAgoAt(daysAgo: number, hours: number, minutes: number): string {
//   const date = new Date();
//   date.setDate(date.getDate() - daysAgo);
//   date.setHours(hours, minutes, 0, 0);
//   return date.toISOString();
// }

// const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// let sampleTransfers: Transfer[] = [
//   {
//     id: "22",
//     code: "TRF-0022",
//     createdAt: daysAgoAt(0, 11, 5),
//     from: "Stall 3",
//     to: "Trade Fair B12",
//     fromId: "balogun",
//     toId: "tradefair",
//     items: [
//       { productId: "george-wrapper", name: "George Wrapper", quantity: 12 },
//     ],
//     status: "pending",
//     requestedAt: daysAgoAt(0, 11, 5),
//     requestedBy: "you",
//   },
//   {
//     id: "21",
//     code: "TRF-0021",
//     createdAt: daysAgoAt(0, 9, 40),
//     from: "Maza Maza",
//     to: "Stall 3",
//     fromId: "maza",
//     toId: "balogun",
//     items: [
//       { productId: "super-wax", name: "Super Wax", quantity: 40 },
//       { productId: "hollandis", name: "Hollandis", quantity: 20 },
//     ],
//     status: "in_transit",
//     requestedAt: daysAgoAt(0, 9, 10),
//     requestedBy: "you",
//     sentAt: daysAgoAt(0, 9, 40),
//     sentBy: "you",
//   },
//   {
//     id: "20",
//     code: "TRF-0020",
//     createdAt: daysAgoAt(3, 15, 12),
//     from: "Maza Maza",
//     to: "Stall 3",
//     fromId: "maza",
//     toId: "balogun",
//     items: [
//       {
//         productId: "hollandis",
//         name: "Hollandis",
//         quantity: 20,
//         arrivedQuantity: 20,
//       },
//       {
//         productId: "swiss-voile",
//         name: "Swiss Voile",
//         quantity: 30,
//         arrivedQuantity: 30,
//       },
//     ],
//     status: "received",
//     requestedAt: daysAgoAt(3, 14, 40),
//     requestedBy: "you",
//     sentAt: daysAgoAt(3, 15, 12),
//     sentBy: "you",
//     receivedAt: daysAgoAt(3, 17, 2),
//     receivedBy: "you",
//   },
//   {
//     id: "19",
//     code: "TRF-0019",
//     createdAt: daysAgoAt(5, 10, 30),
//     from: "Maza Maza",
//     to: "Trade Fair B12",
//     fromId: "maza",
//     toId: "tradefair",
//     items: [
//       {
//         productId: "george-wrapper",
//         name: "George Wrapper",
//         quantity: 10,
//         arrivedQuantity: 10,
//       },
//     ],
//     status: "received",
//     requestedAt: daysAgoAt(5, 10, 0),
//     requestedBy: "you",
//     sentAt: daysAgoAt(5, 10, 30),
//     sentBy: "you",
//     receivedAt: daysAgoAt(5, 12, 15),
//     receivedBy: "you",
//   },
// ];

// const sampleLocations: StockLocation[] = [
//   {
//     id: "maza",
//     name: "Maza Maza Warehouse",
//     kind: "warehouse",
//     itemCount: 201,
//   },
//   { id: "balogun", name: "Balogun Stall 3", kind: "main_shop", itemCount: 32 },
//   { id: "tradefair", name: "Trade Fair Shop B12", kind: "shop", itemCount: 14 },
// ];

// const sampleProductNames: Record<string, string> = {
//   "super-wax": "Super Wax Ankara",
//   hollandis: "Hollandis Wax Print",
//   "swiss-voile": "Swiss Voile Lace",
//   "george-wrapper": "George Wrapper",
//   "aso-oke": "Aso-oke Bundle",
// };

// // How many of each product sit at each location
// const sampleStock: Record<string, Record<string, number>> = {
//   maza: {
//     "super-wax": 85,
//     hollandis: 40,
//     "swiss-voile": 64,
//     "george-wrapper": 0,
//     "aso-oke": 12,
//   },
//   balogun: {
//     "super-wax": 20,
//     hollandis: 15,
//     "swiss-voile": 0,
//     "george-wrapper": 6,
//     "aso-oke": 4,
//   },
//   tradefair: {
//     "super-wax": 5,
//     hollandis: 0,
//     "swiss-voile": 9,
//     "george-wrapper": 0,
//     "aso-oke": 0,
//   },
// };

// // ---------- Request functions ----------

// export async function fetchTransfers(): Promise<Transfer[]> {
//   // TODO: replace with the real request, for example:
//   // const { data } = await api.get<ApiSuccess<{ transfers: Transfer[] }>>('/api/transfers');
//   // return data.body.transfers;
//   await delay(400);
//   return sampleTransfers;
// }

// export async function fetchTransfer(id: string): Promise<Transfer> {
//   // TODO: replace with the real request, for example:
//   // const { data } = await api.get<ApiSuccess<{ transfer: Transfer }>>(`/api/transfers/${id}`);
//   // return data.body.transfer;
//   await delay(400);
//   const transfer = sampleTransfers.find((item) => item.id === id);
//   if (!transfer) throw new Error("Transfer not found");
//   return transfer;
// }

// export async function confirmTransferReceived(
//   id: string,
//   arrived?: Record<string, number>, // amount that arrived per item, when it differs from what was sent
// ): Promise<void> {
//   // TODO: replace with the real request, for example:
//   // await api.post(`/api/transfers/${id}/receive`, { arrived });
//   await delay(400);
//   sampleTransfers = sampleTransfers.map((transfer) =>
//     transfer.id === id
//       ? {
//           ...transfer,
//           status: "received" as const,
//           receivedAt: new Date().toISOString(),
//           receivedBy: "you",
//           items: transfer.items.map((item) => ({
//             ...item,
//             arrivedQuantity:
//               arrived?.[item.productId ?? item.name] ?? item.quantity,
//           })),
//         }
//       : transfer,
//   );
// }

// export async function markTransferSent(id: string): Promise<void> {
//   // TODO: replace with the real request, for example:
//   // await api.post(`/api/transfers/${id}/send`);
//   await delay(400);
//   const now = new Date().toISOString();
//   sampleTransfers = sampleTransfers.map((transfer) =>
//     transfer.id === id && transfer.status === "pending"
//       ? {
//           ...transfer,
//           status: "in_transit" as const,
//           createdAt: now,
//           sentAt: now,
//           sentBy: "you",
//         }
//       : transfer,
//   );
// }

// export async function cancelTransfer(id: string): Promise<void> {
//   // TODO: replace with the real request, for example:
//   // await api.post(`/api/transfers/${id}/cancel`);
//   await delay(400);
//   sampleTransfers = sampleTransfers.filter(
//     (transfer) => !(transfer.id === id && transfer.status === "pending"),
//   );
// }

// export async function fetchLocations(): Promise<StockLocation[]> {
//   // TODO: replace with the real request, for example:
//   // const { data } = await api.get<ApiSuccess<{ locations: StockLocation[] }>>('/api/locations');
//   await delay(300);
//   return sampleLocations;
// }

// export async function fetchLocationProducts(
//   locationId: string,
// ): Promise<LocationProduct[]> {
//   // TODO: replace with the real request (the products held at one location)
//   await delay(300);
//   const stock = sampleStock[locationId] ?? {};
//   return Object.entries(sampleProductNames).map(([id, name]) => ({
//     id,
//     name,
//     available: stock[id] ?? 0,
//   }));
// }

// export async function createTransfer(
//   input: CreateTransferInput,
// ): Promise<Transfer> {
//   // TODO: replace with the real request, for example:
//   // const { data } = await api.post<ApiSuccess<{ transfer: Transfer }>>('/api/transfers', input);
//   // return data.body.transfer;
//   await delay(500);

//   const from = sampleLocations.find((location) => location.id === input.fromId);
//   const to = sampleLocations.find((location) => location.id === input.toId);
//   if (!from || !to) throw new Error("Location not found");

//   const nextNumber = Math.max(...sampleTransfers.map((t) => Number(t.id))) + 1;
//   const now = new Date().toISOString();

//   const transfer: Transfer = {
//     id: String(nextNumber),
//     code: `TRF-${String(nextNumber).padStart(4, "0")}`,
//     createdAt: now,
//     from: from.name,
//     to: to.name,
//     fromId: from.id,
//     toId: to.id,
//     items: input.items.map(({ productId, quantity }) => ({
//       productId,
//       name: sampleProductNames[productId] ?? productId,
//       quantity,
//     })),
//     status: input.sendNow ? "in_transit" : "pending",
//     requestedAt: now,
//     requestedBy: "you",
//     ...(input.sendNow ? { sentAt: now, sentBy: "you" } : {}),
//   };

//   sampleTransfers = [transfer, ...sampleTransfers];
//   return transfer;
// }

// export async function updateTransfer(
//   id: string,
//   input: CreateTransferInput,
// ): Promise<Transfer> {
//   // TODO: replace with the real request, for example:
//   // const { data } = await api.patch<ApiSuccess<{ transfer: Transfer }>>(`/api/transfers/${id}`, input);
//   // return data.body.transfer;
//   await delay(500);

//   const from = sampleLocations.find((location) => location.id === input.fromId);
//   const to = sampleLocations.find((location) => location.id === input.toId);
//   const existing = sampleTransfers.find((transfer) => transfer.id === id);
//   if (!from || !to) throw new Error("Location not found");
//   if (!existing || existing.status !== "pending") {
//     throw new Error("Only a transfer that has not been sent can be edited");
//   }

//   const now = new Date().toISOString();
//   const updated: Transfer = {
//     ...existing,
//     from: from.name,
//     to: to.name,
//     fromId: from.id,
//     toId: to.id,
//     items: input.items.map(({ productId, quantity }) => ({
//       productId,
//       name: sampleProductNames[productId] ?? productId,
//       quantity,
//     })),
//     ...(input.sendNow
//       ? {
//           status: "in_transit" as const,
//           createdAt: now,
//           sentAt: now,
//           sentBy: "you",
//         }
//       : {}),
//   };

//   sampleTransfers = sampleTransfers.map((transfer) =>
//     transfer.id === id ? updated : transfer,
//   );
//   return updated;
// }

// // ---------- Hooks ----------

// export const transferKeys = {
//   all: ["transfers"] as const,
//   detail: (id: string) => ["transfers", id] as const,
// };

// export function useTransfers() {
//   return useQuery({
//     queryKey: transferKeys.all,
//     queryFn: fetchTransfers,
//   });
// }

// export function useTransfer(id: string | undefined) {
//   return useQuery({
//     queryKey: transferKeys.detail(id ?? ""),
//     queryFn: () => fetchTransfer(id as string),
//     enabled: Boolean(id),
//     retry: false,
//   });
// }

// export function useConfirmTransferReceived() {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: (id: string) => confirmTransferReceived(id),
//     // Reload the list and the details so every screen shows "Received"
//     onSuccess: () =>
//       queryClient.invalidateQueries({ queryKey: transferKeys.all }),
//   });
// }

// export const locationKeys = {
//   all: ["locations"] as const,
//   products: (id: string) => ["locations", id, "products"] as const,
// };

// export function useLocations() {
//   return useQuery({
//     queryKey: locationKeys.all,
//     queryFn: fetchLocations,
//   });
// }

// export function useLocationProducts(locationId: string | null) {
//   return useQuery({
//     queryKey: locationKeys.products(locationId ?? ""),
//     queryFn: () => fetchLocationProducts(locationId as string),
//     enabled: Boolean(locationId),
//   });
// }

// export function useCreateTransfer() {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn: createTransfer,
//     // Reload the list so the new transfer shows up in its column
//     onSuccess: () =>
//       queryClient.invalidateQueries({ queryKey: transferKeys.all }),
//   });
// }

// // Reloads the lists and the details after any change to a transfer
// function useTransferMutation<TVariables, TData>(
//   mutationFn: (variables: TVariables) => Promise<TData>,
// ) {
//   const queryClient = useQueryClient();
//   return useMutation({
//     mutationFn,
//     onSuccess: () =>
//       queryClient.invalidateQueries({ queryKey: transferKeys.all }),
//   });
// }

// // "Confirm all received" (no amounts) or "Different amount arrived" (with amounts)
// export function useReceiveTransfer() {
//   return useTransferMutation(
//     ({ id, arrived }: { id: string; arrived?: Record<string, number> }) =>
//       confirmTransferReceived(id, arrived),
//   );
// }

// export function useMarkTransferSent() {
//   return useTransferMutation((id: string) => markTransferSent(id));
// }

// export function useCancelTransfer() {
//   return useTransferMutation((id: string) => cancelTransfer(id));
// }

// export function useUpdateTransfer() {
//   return useTransferMutation(
//     ({ id, input }: { id: string; input: CreateTransferInput }) =>
//       updateTransfer(id, input),
//   );
// }
