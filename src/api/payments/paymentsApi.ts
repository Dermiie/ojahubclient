import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";

import { fetchCustomers, fetchInvoices, getItemsSummary } from "@/lib/invoices";

export type PaymentMethod = "Transfer" | "Cash" | "Card";
export type PaymentStatus = "Verified" | "Recorded";
export type PaymentFilter = "All" | PaymentMethod;

export interface Payment {
  id: string;
  customerName: string;
  customerInitials: string;
  customerPhone?: string;
  invoiceNumber: string;
  invoiceNote: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference: string;
  receiptCode: string;
  fromName: string;
  fromSub: string;
  paidInto?: string;
  paidIntoNote?: string;
  settlementAccount?: string;
  paidAt: string;
}

export interface PaymentsSummary {
  receivedToday: number;
  transfersAmount: number;
  cashAmount: number;
  cardAmount: number;
  verifiedTransfersCount: number;
  verifiedTransfersAmount: number;
  cashAndCardAmount: number;
}

export interface PaymentListParams {
  page?: number;
  limit?: number;
  method?: PaymentFilter;
  search?: string;
}

export interface PaymentsPage {
  items: Payment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const paymentKeys = {
  all: ["payments"] as const,
  list: (p: PaymentListParams) => [...paymentKeys.all, "list", p] as const,
  summary: () => [...paymentKeys.all, "summary"] as const,
  detail: (id: string) => [...paymentKeys.all, "detail", id] as const,
};

const METHODS = {
  Cash: "Cash",
  "Transfer to my account": "Transfer",
  POS: "Card",
} as const;

const FROM_SUB: Record<PaymentMethod, string> = {
  Transfer: "Bank transfer",
  Cash: "Cash",
  Card: "POS",
};

const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// Payments are read from the invoices' recorded payments. Replace with
// api.get("/api/payments") when the backend exposes it.
async function loadPayments(): Promise<Payment[]> {
  const [invoices, customers] = await Promise.all([fetchInvoices(), fetchCustomers()]);
  const names = new Map(customers.map((c) => [c.id, c.name]));
  const payments: Payment[] = [];

  for (const invoice of invoices) {
    for (const p of invoice.payments ?? []) {
      if (p.mode === "book-down" || !p.method) continue;

      const name = names.get(invoice.customerId) ?? "Customer";
      const method = METHODS[p.method];
      const code = p.id.replace(/\D/g, "").slice(-5) || p.id;
      const items = getItemsSummary(invoice);

      payments.push({
        id: p.id,
        customerName: name,
        customerInitials: initialsOf(name),
        invoiceNumber: invoice.no,
        invoiceNote: `${items} . ${invoice.status === "Paid" ? "marked paid, stock updated" : "payment recorded"}`,
        amount: p.amount,
        method,
        status: method === "Transfer" ? "Verified" : "Recorded",
        reference: `OJH-PAY-${code}`,
        receiptCode: code,
        fromName: name.toUpperCase(),
        fromSub: FROM_SUB[method],
        paidAt: p.createdAt,
      });
    }
  }

  return payments.sort((a, b) => b.paidAt.localeCompare(a.paidAt));
}

export async function fetchPayments(params: PaymentListParams = {}): Promise<PaymentsPage> {
  const { page = 1, limit = 10, method = "All", search = "" } = params;
  const q = search.trim().toLowerCase();

  const filtered = (await loadPayments()).filter(
    (p) =>
      (method === "All" || p.method === method) &&
      (!q ||
        p.customerName.toLowerCase().includes(q) ||
        p.invoiceNumber.toLowerCase().includes(q) ||
        (p.customerPhone ?? "").replace(/\s/g, "").includes(q)),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * limit;

  return {
    items: filtered.slice(start, start + limit),
    total: filtered.length,
    page: current,
    limit,
    totalPages,
  };
}

export async function fetchPaymentSummary(): Promise<PaymentsSummary> {
  const today = new Date().toDateString();
  const todays = (await loadPayments()).filter((p) => new Date(p.paidAt).toDateString() === today);
  const sum = (items: Payment[]) => items.reduce((total, p) => total + p.amount, 0);

  const transfers = todays.filter((p) => p.method === "Transfer");
  const cash = todays.filter((p) => p.method === "Cash");
  const card = todays.filter((p) => p.method === "Card");

  return {
    receivedToday: sum(todays),
    transfersAmount: sum(transfers),
    cashAmount: sum(cash),
    cardAmount: sum(card),
    verifiedTransfersCount: transfers.filter((p) => p.status === "Verified").length,
    verifiedTransfersAmount: sum(transfers),
    cashAndCardAmount: sum(cash) + sum(card),
  };
}

export async function fetchPayment(id: string): Promise<Payment> {
  const found = (await loadPayments()).find((p) => p.id === id);
  if (!found) throw new Error("Payment not found");
  return found;
}

export const usePayments = (params: PaymentListParams = {}) =>
  useQuery({
    ...queryOptions({ queryKey: paymentKeys.list(params), queryFn: () => fetchPayments(params) }),
    placeholderData: keepPreviousData,
  });

export const usePaymentSummary = () =>
  useQuery(queryOptions({ queryKey: paymentKeys.summary(), queryFn: fetchPaymentSummary }));

export const usePayment = (id: string) =>
  useQuery(queryOptions({ queryKey: paymentKeys.detail(id), queryFn: () => fetchPayment(id), enabled: !!id }));
