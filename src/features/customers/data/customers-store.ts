// ROUTES: Customers persistence — list/detail/form all read from here.
// Swap this file for API calls later without touching pages.

import {
  CUSTOMERS_STORAGE_KEY,
  saveCustomer,
  type Customer,
} from "@/lib/invoices";
import { SAMPLE_CUSTOMERS } from "./sample-data";
import type { CustomerRecord, PriceProfile } from "../types/customer";

const EXTENDED_KEY = "ojahub-customers-extended";

export function getCustomers(): CustomerRecord[] {
  try {
    const raw = localStorage.getItem(EXTENDED_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as CustomerRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    /* ignore */
  }
  return SAMPLE_CUSTOMERS;
}

export function getCustomer(id: string | undefined): CustomerRecord | null {
  if (!id) return null;
  return getCustomers().find((c) => c.id === id) ?? null;
}

function writeAll(list: CustomerRecord[]) {
  localStorage.setItem(EXTENDED_KEY, JSON.stringify(list));
  // Outward sync for invoice "Choose customer"
  const simple: Customer[] = list.map((c) => ({
    id: c.id,
    name: c.name,
    balance: c.balance,
  }));
  localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(simple));
}

export function upsertCustomer(
  payload: { name: string; phone?: string; priceProfile: PriceProfile },
  existingId?: string,
): CustomerRecord {
  const list = getCustomers();

  if (existingId) {
    const next = list.map((c) =>
      c.id === existingId
        ? {
            ...c,
            name: payload.name,
            phone: payload.phone,
            priceProfile: payload.priceProfile,
          }
        : c,
    );
    writeAll(next);
    return next.find((c) => c.id === existingId)!;
  }

  const id = payload.name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
    .concat(String(Date.now()).slice(-3));

  const created: CustomerRecord = {
    id,
    name: payload.name,
    phone: payload.phone,
    priceProfile: payload.priceProfile,
    balance: 0,
    lastBought: undefined,
    boughtThisYear: 0,
    invoiceCount: 0,
    createdAt: new Date().toISOString(),
    history: [],
  };

  writeAll([created, ...list]);
  void saveCustomer({ id: created.id, name: created.name });
  return created;
}