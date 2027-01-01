import type {
  ApiCustomerListItem,
  BuyerType,
} from '@/api/customers/customersApi';
import type { InvoiceInput } from '@/api/invoices/invoicesApi';
import type { Product } from '@/features/products/types';

export interface InvoiceLine {
  productId: string;
  name: string; // only for showing; the server works out the price
  qty: number;
}

// the customer fields an invoice needs: a list row, a new customer,
// or a draft being edited (which has no buyer type or balance)
export type InvoiceCustomer = Pick<
  ApiCustomerListItem,
  '_id' | 'name' | 'phone' | 'priceProfileId'
> & {
  buyerType?: BuyerType;
  totalOwedKobo?: number;
};

// what goes to the Review screen in router state
export interface ReviewState {
  input: InvoiceInput;
  draftId?: string; // set when editing an existing draft
  lineNames: Record<string, string>;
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

// A guide price while the trader builds the invoice: the tier of this price
// profile that covers the quantity. Review shows the server's real price.
export function estimateUnitPriceKobo(
  product: Product | undefined,
  priceProfileId: string | undefined,
  qty: number,
): number | null {
  const tiers = (product?.serverPrices ?? [])
    .filter((price) => price.priceProfileId === priceProfileId)
    .sort((a, b) => a.minQuantity - b.minQuantity);

  const tier =
    tiers.find(
      (price) =>
        qty >= price.minQuantity &&
        (price.maxQuantity === null || qty <= price.maxQuantity),
    ) ?? tiers.filter((price) => qty >= price.minQuantity).at(-1);

  return tier ? tier.priceKobo : null;
}
