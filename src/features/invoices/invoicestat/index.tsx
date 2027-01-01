import { useInvoicesSummary } from '@/api/invoices/invoicesApi';
import { formatNaira, koboToNaira } from '@/lib/money';

export default function InvoiceStats() {
  const summary = useInvoicesSummary();
  const today = summary.data;

  const cards = [
    { label: 'Received today', value: today?.receivedToday },
    { label: 'Transfers verified', value: today?.verifiedTransfers },
    { label: 'Cash and POS', value: today?.cashAndPos },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-xl border p-4">
          <p className="text-sm text-text-secondary">{card.label}</p>
          <p className="text-2xl font-semibold">
            {card.value ? formatNaira(koboToNaira(card.value.amountKobo)) : '—'}
          </p>
          <p className="text-xs text-text-tertiary">
            {card.value ? `${card.value.count} payments` : 'Loading…'}
          </p>
        </div>
      ))}
    </div>
  );
}
