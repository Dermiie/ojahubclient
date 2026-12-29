import { useEffect, useState } from 'react';

const BANKS = [
  'Access Bank',
  'First Bank',
  'GTBank',
  'Kuda',
  'Moniepoint',
  'Opay',
  'Palmpay',
  'UBA',
  'Zenith Bank',
];

const MIN_PARTS = [
  '₦10,000 or more',
  '₦20,000 or more',
  '₦50,000 or more',
  '₦100,000 or more',
];

type Lookup =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; name: string }
  | { status: 'error'; message: string };

// TODO: replace with a real call to your backend / bank lookup API
async function resolveAccount(): Promise<string> {
  await new Promise((r) => setTimeout(r, 600));
  return 'ADAEZE OKONKWO';
}

const labelClass = 'text-[13px] md:text-[14px] font-medium text-[#1c2a22]';

const fieldClass =
  'w-full rounded-xl md:rounded-2xl border border-[#d9dedb] bg-white px-3.5 py-3 md:px-4 md:py-3.5 ' +
  'text-[14px] md:text-[16px] text-[#1c2a22] ' +
  'focus:outline-none focus:border-[#2d8a57] focus:ring-2 focus:ring-[#2d8a57]/30';

const Chevron = () => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1c2a22] md:right-4"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export default function Payout() {
  const [bank, setBank] = useState('Access Bank');
  const [accountNumber, setAccountNumber] = useState('');
  const [lookup, setLookup] = useState<Lookup>({ status: 'idle' });
  const [allowPartPayments, setAllowPartPayments] = useState(true);
  const [minPart, setMinPart] = useState(MIN_PARTS[2]);

  useEffect(() => {
    if (!bank || accountNumber.length !== 10) {
      return;
    }

    let cancelled = false;

    Promise.resolve()
      .then(() => {
        if (cancelled) return undefined;
        setLookup({ status: 'loading' });
        return resolveAccount();
      })
      .then((name) => {
        if (!cancelled && name) {
          setLookup({ status: 'found', name });
        }
      })
      .catch(
        () =>
          !cancelled &&
          setLookup({
            status: 'error',
            message:
              "We couldn't find that account. Check the number and bank.",
          }),
      );

    return () => {
      cancelled = true;
    };
  }, [bank, accountNumber]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (lookup.status !== 'found') return;
    // TODO: send { bank, accountNumber, allowPartPayments, minPart } to your API
    // console.log('Saved', { bank, accountNumber, allowPartPayments, minPart });
  };

  return (
    <div className="grid gap-6 font-['DM_Sans',sans-serif]">
      <form
        onSubmit={handleSave}
        className="md:rounded-[28px] md:border md:border-[#e3e7e4] md:p-6"
      >
        <h2 className="text-[15px] md:text-[16px] font-bold text-[#1c2a22]">
          Payout account
        </h2>
        <p className="text-[12px] md:text-[14px] text-[#6b7771]">
          <span className="md:hidden">
            Money customers pay through OjaHub is sent to this account.
          </span>
          <span className="hidden md:inline">
            Money customers pay through OjaHub is sent here
          </span>
        </p>

        {/* Bank + account number */}
        <div className="mt-4 grid gap-3 md:grid-cols-2 md:gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="bank" className={labelClass}>
              Bank
            </label>
            <div className="relative">
              <select
                id="bank"
                value={bank}
                onChange={(e) => {
                  setBank(e.target.value);
                  setLookup({ status: 'idle' });
                }}
                className={fieldClass + ' appearance-none pr-10 md:pr-11'}
              >
                {BANKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <Chevron />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="account-number" className={labelClass}>
              <span className="md:hidden">Account</span>
              <span className="hidden md:inline">Account number</span>
            </label>
            <input
              id="account-number"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              placeholder="10 digits"
              value={accountNumber}
              onChange={(e) => {
                setAccountNumber(e.target.value.replace(/\D/g, ''));
                setLookup({ status: 'idle' });
              }}
              className={fieldClass + ' font-medium'}
            />
          </div>
        </div>

        {/* Account name result */}
        <div aria-live="polite">
          {lookup.status === 'loading' && (
            <p className="mt-3 text-[12px] md:mt-4 md:text-[14px] text-[#6b7771]">
              Checking account…
            </p>
          )}

          {lookup.status === 'error' && (
            <p
              role="alert"
              className="mt-3 text-[12px] md:mt-4 md:text-[14px] text-[#b42318]"
            >
              {lookup.message}
            </p>
          )}

          {lookup.status === 'found' && (
            <>
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#e6f1ea] p-2.5 md:mt-4 md:gap-4 md:rounded-2xl md:p-3.5">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#2d8a57] text-white md:h-12 md:w-12">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 md:h-[22px] md:w-[22px]"
                  >
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                </div>
                <div>
                  <p className="text-[10px] md:text-[14px] text-[#2d8a57]">
                    Account name found
                  </p>
                  <p className="text-[12px] md:text-[18px] font-bold text-[#143d2a]">
                    {lookup.name}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-snug text-[#6b7771] md:hidden">
                Check the name is yours before saving. For your safety, changes
                are confirmed with a code sent to your phone.
              </p>
            </>
          )}
        </div>

        {/* Payout rules */}
        <section className="mt-4 rounded-2xl border border-[#e3e7e4] bg-[#f3f5f4] p-3.5 md:rounded-3xl md:p-6">
          <h3 className="text-[14px] md:text-[16px] font-bold text-[#1c2a22]">
            Payout rules
          </h3>

          <div className="mt-1 flex items-start justify-between gap-3 md:gap-4">
            <div>
              <p
                id="part-pay-label"
                className="text-[12px] md:text-[14px] font-semibold text-[#1c2a22]"
              >
                Let customers pay part of an invoice
              </p>
              <p className="text-[10px] leading-snug md:text-[13px] text-[#6b7771]">
                They can pay in parts with the same link. Every part is
                verified.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={allowPartPayments}
              aria-labelledby="part-pay-label"
              onClick={() => setAllowPartPayments((v) => !v)}
              className={
                'relative h-6 w-10 shrink-0 rounded-full transition-colors md:h-8 md:w-14 ' +
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d8a57] ' +
                (allowPartPayments ? 'bg-[#2d8a57]' : 'bg-[#c9cfcc]')
              }
            >
              <span
                className={
                  'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform md:left-1 md:top-1 md:h-6 md:w-6 ' +
                  (allowPartPayments
                    ? 'translate-x-4 md:translate-x-6'
                    : 'translate-x-0')
                }
              />
            </button>
          </div>

          <div
            className={
              'mt-3 md:mt-4 ' + (allowPartPayments ? '' : 'opacity-50')
            }
          >
            <label
              htmlFor="min-part"
              className="text-[12px] md:text-[14px] font-semibold text-[#1c2a22]"
            >
              Smallest part they can pay
            </label>
            <div className="relative mt-1.5">
              <select
                id="min-part"
                value={minPart}
                disabled={!allowPartPayments}
                onChange={(e) => setMinPart(e.target.value)}
                className={
                  fieldClass +
                  ' appearance-none pr-10 text-[12px] md:text-[16px] md:pr-11 disabled:cursor-not-allowed'
                }
              >
                {MIN_PARTS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <Chevron />
            </div>
            <p className="mt-2.5 text-[10px] md:mt-3 md:text-[13px] text-[#6b7771]">
              You can change this for one customer on their profile.
            </p>
          </div>
        </section>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-3 md:flex-row-reverse md:justify-start">
          <button
            type="submit"
            disabled={lookup.status !== 'found'}
            className="rounded-full bg-[#2d8a57] px-6 py-3 text-[14px] md:text-[16px] font-bold text-white transition-colors hover:bg-[#25754a] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d8a57]"
          >
            Save payout account
          </button>
          <button
            type="button"
            className="rounded-full bg-[#eef0ef] px-6 py-3 text-[14px] md:text-[16px] font-bold text-[#1c2a22] transition-colors hover:bg-[#e3e7e4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d8a57]"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
