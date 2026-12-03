import { Button } from '../ui/button';
import AddInvoice from '@/assets/Images/AddInvoice.png';
import { ArrowRight } from 'lucide-react';

export default function EmptyInvoice() {
  return (
    <div className="p-6 border border-border-subtle rounded-2xl flex justify-center items-center flex-col text-center">
      <div className="h-20 w-20 mb-5">
        <img src={AddInvoice} className="size-full object-contain" />
      </div>
      <div className="space-y-2 mb-4">
        <h2 className="text-h5-bold">No invoices yet</h2>
        <p className="text-text-secondary">
          Create an invoice, send it on WhatsApp and your customer pays with
          their own one-time account number.
        </p>
      </div>
      <Button size={'lg'}>
        Create invoice <ArrowRight />
      </Button>
    </div>
  );
}
