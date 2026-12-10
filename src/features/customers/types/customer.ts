export type CustomerFilter =
  | "all"
  | "owing"
  | "bulk-importer"
  | "semi-wholesale"
  | "retail";

/** Price profile shown on list, filters, and new-customer cards */
export type PriceProfile = "Retail" | "Semi-wholesale" | "Bulk importer";

export type HistoryStatus =
  | "Booked down"
  | "Part-paid"
  | "Paid"
  | "Cancelled";

export interface CustomerHistoryItem {
  id: string;
  item: string;
  details: string;
  date: string;
  status: HistoryStatus;
  amount: number; // positive = charge, negative = payment
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone?: string;
  /** Price profile — drives filters and list column */
  priceProfile: PriceProfile;
  /** Positive = customer owes merchant */
  balance: number;
  lastBought?: string;
  boughtThisYear?: number;
  invoiceCount?: number;
  notes?: string;
  createdAt: string;
  history?: CustomerHistoryItem[];
}
