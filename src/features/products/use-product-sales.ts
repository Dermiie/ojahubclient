// Works out the "Sold this week" numbers of one product from the invoices.
import { useQuery } from "@tanstack/react-query";
import {
  getInvoices,
  invoiceKeys,
  type ApiInvoice,
} from "@/api/invoices/invoicesApi";
import type { DailySale } from "./types";

// the most invoices the server gives in one go, and the most pages we read
const LIMIT = 100;
const MAX_PAGES = 20;

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// the start of a day (00:00) in the user's own time
const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

// all the open invoices, page by page (drafts are not sales)
async function getAllOpenInvoices() {
  const invoices: ApiInvoice[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const result = await getInvoices({ page, limit: LIMIT, status: "open" });
    invoices.push(...result.invoices);
    if (!result.pagination.hasNextPage) break;
  }
  return invoices;
}

// the last 7 days for one product: oldest first, today last
function buildWeek(invoices: ApiInvoice[], productId: string) {
  const today = startOfDay(new Date());

  // seven days, all on zero
  const days: DailySale[] = [];
  for (let ago = 6; ago >= 0; ago--) {
    const date = new Date(today);
    date.setDate(today.getDate() - ago);
    days.push({
      day: ago === 0 ? "Today" : DAY_NAMES[date.getDay()],
      quantity: 0,
    });
  }

  let revenueKobo = 0;
  for (const invoice of invoices) {
    // a draft that was sent later counts from the day it was sent
    const soldOn = startOfDay(new Date(invoice.sentAt ?? invoice.createdAt));
    // how many days ago: 0 is today, 6 is the oldest day on the chart
    const ago = Math.round((today.getTime() - soldOn.getTime()) / 86400000);
    if (ago < 0 || ago > 6) continue;

    // only the lines of this product
    for (const item of invoice.items) {
      if (item.productId !== productId) continue;
      days[6 - ago].quantity += item.quantity;
      revenueKobo += item.lineTotalKobo;
    }
  }

  // the card shows naira, the server uses kobo
  return { revenue: revenueKobo / 100, days };
}

export function useProductSales(productId: string) {
  return useQuery({
    // one request for all products, each card picks out its own product
    queryKey: [...invoiceKeys.all, "open-all"],
    queryFn: getAllOpenInvoices,
    staleTime: 60_000,
    select: (invoices) => buildWeek(invoices, productId),
  });
}
