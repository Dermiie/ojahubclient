import type { Transfer, TransferItem } from '@/api/transfers/transfersApi';

function clockTime(date: Date): string {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours % 12 || 12}:${minutes}${hours >= 12 ? 'pm' : 'am'}`;
}

function daysSince(date: Date): number {
  const startOfDay = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  return Math.round(
    (startOfDay(new Date()) - startOfDay(date)) / (24 * 60 * 60 * 1000),
  );
}

// "Today 11:05am", "Mon 3:12pm", or "12 Nov 3:12pm" for older transfers
export function formatTransferTime(isoDate: string): string {
  const date = new Date(isoDate);
  const daysAgo = daysSince(date);

  let day: string;
  if (daysAgo <= 0) {
    day = 'Today';
  } else if (daysAgo < 7) {
    day = date.toLocaleDateString('en-GB', { weekday: 'short' });
  } else {
    day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }

  return `${day} ${clockTime(date)}`;
}

// "today at 5:02pm", "on Monday at 5:02pm", or "on 12 Nov at 5:02pm"
export function formatLongTime(isoDate: string): string {
  const date = new Date(isoDate);
  const daysAgo = daysSince(date);
  const time = clockTime(date);

  if (daysAgo <= 0) return `today at ${time}`;
  if (daysAgo < 7) {
    return `on ${date.toLocaleDateString('en-GB', { weekday: 'long' })} at ${time}`;
  }
  return `on ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} at ${time}`;
}

// "Super Wax x 40 · Hollandis x 20"
export function formatItems(items: TransferItem[]): string {
  return items.map((item) => `${item.name} x ${item.quantity}`).join(' · ');
}

// The line under a card: item names when we have them (details),
// otherwise the counts the list gives ("2 products · 10 units")
export function formatTransferItems(transfer: Transfer): string {
  if (transfer.items.length > 0) return formatItems(transfer.items);
  const products = `${transfer.itemsCount} product${transfer.itemsCount === 1 ? '' : 's'}`;
  const units = `${transfer.totalUnits} unit${transfer.totalUnits === 1 ? '' : 's'}`;
  return `${products} · ${units}`;
}

export function totalQuantity(items: TransferItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function newestFirst(a: Transfer, b: Transfer): number {
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

// Identifies an item inside a transfer (the product id, or the name while ids are missing)
export function itemKey(item: TransferItem): string {
  return item.productId ?? item.name;
}
