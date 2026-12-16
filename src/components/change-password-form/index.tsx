import { useState, type ComponentProps } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';

const PasswordInput = (props: Omit<ComponentProps<'input'>, 'type'>) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`${inputClass} pr-11`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
      >
        {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  );
};

const inputClass =
  'w-full rounded-xl border border-border-default px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-1 focus:ring-green-700';

const Rule = ({ ok, label }: { ok: boolean; label: string }) => (
  <span
    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
      ok ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
    }`}
  >
    <Check />
    {label}
  </span>
);
export default function ChangePasswordForm({ onDone }: { onDone: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  const rules = [
    { label: '8+ characters', ok: next.length >= 8 },
    { label: 'A number', ok: /\d/.test(next) },
    { label: 'An uppercase letter', ok: /[A-Z]/.test(next) },
  ];

  // const matches = next.length > 0 && next === confirm;
  const canSubmit = current && rules.every((r) => r.ok);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onDone();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="current" className="text-sm font-semibold">
          Current password
        </label>
        <PasswordInput
          id="current"
          autoComplete="current-password"
          placeholder="Your current password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="new" className="text-sm font-semibold">
          New password
        </label>
        <PasswordInput
          id="new"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          className={inputClass}
        />
        <div className="flex flex-wrap gap-2 pt-1">
          {rules.map((r) => (
            <Rule key={r.label} ok={r.ok} label={r.label} />
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="confirm" className="text-sm font-semibold">
          Confirm new password
        </label>
        <PasswordInput
          id="confirm"
          autoComplete="new-password"
          placeholder="Type it again"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={inputClass}
        />
      </div>

      <a
        href="/auth/forgot-password"
        className="block text-xs font-semibold text-green-700"
      >
        Forgot your current password?
      </a>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onDone}
          className="rounded-full border border-border-default px-5 py-2.5 text-sm font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!canSubmit}
          className="rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Update password
        </button>
      </div>
    </form>
  );
}
