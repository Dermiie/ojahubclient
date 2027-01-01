// Customer payments: the trader records cash or POS money for an invoice.
// Backend branch: feature/payment/customer/invoice (not on Render yet).
// Transfers are not recorded here: they come in through the payment link.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, publicApi, type ApiSuccess } from '@/api/api';
import { invoiceKeys, type ApiInvoice } from '@/api/invoices/invoicesApi';

export type ManualPaymentMethod = 'cash' | 'pos';

export interface RecordPaymentInput {
  invoiceId: string;
  amountKobo: number;
  method: ManualPaymentMethod;
}

export interface RecordedPayment {
  payment: {
    _id: string;
    amountKobo: number;
    method: ManualPaymentMethod;
    reference: string;
    paidAt: string;
  };
  invoice: ApiInvoice; // the invoice with the payment applied
  receiptUrl: string;
}

export interface StartTransferInput {
  amountKobo: number;
  customerEmail: string; // Paystack needs one for now
}

export interface TransferInstructions {
  accountName: string;
  accountNumber: string;
  bankName: string;
  amountKobo: number;
  expiresAt: string; // the account only takes money until then (30 minutes)
  instruction: string;
}

export interface StartedTransfer {
  reference: string;
  amountKobo: number;
  transferInstructions: TransferInstructions;
}

export interface ConfirmedTransfer {
  alreadyProcessed: boolean;
  receiptUrl?: string; // only sent the first time the payment is confirmed
  payment: { status: string; amountKobo: number; reference: string };
}

export async function recordPayment(
  input: RecordPaymentInput,
): Promise<RecordedPayment> {
  const { data } = await api.post<ApiSuccess<RecordedPayment>>(
    '/api/customer-payments/record',
    input,
  );
  return data.body;
}
// public: no session, so publicApi (a 401 must not open the trader login)
export async function startTransfer(
  token: string,
  input: StartTransferInput,
): Promise<StartedTransfer> {
  const { data } = await publicApi.post<ApiSuccess<StartedTransfer>>(
    `/api/customer-payments/checkout/${token}`,
    input,
  );
  return data.body;
}

// 400 means Paystack has not seen the money yet; the buyer can ask again
export async function confirmTransfer(
  reference: string,
): Promise<ConfirmedTransfer> {
  const { data } = await publicApi.post<ApiSuccess<ConfirmedTransfer>>(
    '/api/customer-payments/verify',
    { reference },
  );
  return data.body;
}

export const useStartTransfer = (token: string) =>
  useMutation({
    mutationFn: (input: StartTransferInput) => startTransfer(token, input),
  });

export function useConfirmTransfer(token: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: confirmTransfer,
    // the link now shows the new balance (or "fully paid")
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: invoiceKeys.checkout(token) }),
  });
}

// ---------- The trader records cash or POS ----------

export function useRecordPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recordPayment,
    onSuccess: ({ invoice }) => {
      // the details page shows the new balance at once
      queryClient.setQueryData(invoiceKeys.detail(invoice._id), invoice);
      // lists, today's totals and the customer's balance changed
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.summary });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}
