import { ReceiptText } from 'lucide-react';

export default function MoneyOwed() {
  return (
    <div className="bg-secondary-base/20 rounded-2xl p-6 text-secondary-active space-y-3">
      <div className="p-2 bg-background-main w-fit rounded-lg">
        <ReceiptText size={20} className="" />
      </div>
      <p>Money owed to you</p>
      <p className="text-h2-bold text-chart-5">₦0</p>
      <p>
        When a customer pays part or asks you to “book me down”, what they owe
        is tracked here automatically.
      </p>
    </div>
  );
}
