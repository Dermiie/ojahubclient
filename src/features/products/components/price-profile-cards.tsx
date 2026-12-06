// Mobile list of price profiles (hidden on desktop, the table shows there)
import { useState } from 'react';
import pencilIcon from '../assets/icons/pencil.svg';
import { SAMPLE_PRODUCTS } from '../data/sample-data';

const PROFILES = [
  {
    id: 'retail',
    letters: 'R',
    name: 'Retail',
    note: '42 customers · walk-in buyers',
    isDefault: true,
    avatarClass: 'bg-[#F4F6F5] text-[#1F2A24]',
  },
  {
    id: 'semi-wholesale',
    letters: 'SW',
    name: 'Semi-wholesale',
    note: '12 customers · small shops',
    isDefault: false,
    avatarClass: 'bg-[#E7F3EC] text-[#257349]',
  },
  {
    id: 'bulk-importer',
    letters: 'BI',
    name: 'Bulk importer',
    note: '6 customers · big orders',
    isDefault: false,
    avatarClass: 'bg-[#F8ECDF] text-[#4E331C]',
  },
];

// the prices come from Super Wax Ankara for now, same as the desktop table
const product = SAMPLE_PRODUCTS.find((item) => item.id === 'super-wax-ankara');

// the price and the minimum for one profile, Retail starts at 1
const tierFor = (name: string) => {
  const tier = product?.priceTiers?.find((item) => item.label === name);
  return {
    price: tier?.price ?? product?.retailPrice ?? 0,
    minimum: tier?.minimum ?? 1,
  };
};

// the starting price and minimum of every profile
const START_VALUES: Record<string, { price: number; minimum: number }> =
  Object.fromEntries(
    PROFILES.map((profile) => [profile.id, tierFor(profile.name)]),
  );

// keep only the numbers when someone types
const onlyDigits = (text: string) => text.replace(/\D/g, '');

// the label above each box
const labelStyle = 'text-[12px] leading-none tracking-[-0.02em] text-[#727E79]';

// the box you type in
const boxStyle =
  'flex h-[48px] items-center gap-1 rounded-[16px] border border-[#848E89] px-3 text-[16px] font-medium leading-none text-[#1F2A24]';

export default function PriceProfileCards() {
  // the saved price and minimum for each profile
  const [values, setValues] = useState(START_VALUES);
  // which card is open for editing, null means none
  const [editing, setEditing] = useState<string | null>(null);
  // what is typed in the boxes right now, not saved yet
  const [draft, setDraft] = useState({ price: '', minimum: '' });

  // pencil clicked: open that card and fill the boxes with its numbers
  const startEdit = (id: string) => {
    setEditing(id);
    setDraft({
      price: String(values[id].price),
      minimum: String(values[id].minimum),
    });
  };

  // cancel: close the card and throw away what was typed
  const cancel = () => setEditing(null);

  // the price must be above 0 and the minimum at least 1
  const canSave = Number(draft.price) > 0 && Number(draft.minimum) >= 1;

  // save: keep the typed numbers and close the card
  const save = () => {
    if (!editing || !canSave) return;
    setValues({
      ...values,
      [editing]: {
        price: Number(draft.price),
        minimum: Number(draft.minimum),
      },
    });
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-[18px] lg:hidden">
      {/* the three profile cards */}
      <div className="flex flex-col gap-[10px]">
        {PROFILES.map((profile) => (
          <div
            key={profile.id}
            className="flex flex-col rounded-[22px] border border-[#D1D1D1] p-4"
          >
            {/* the card as it always looked */}
            <div className="flex items-center gap-[14px]">
              {/* letters box */}
              <div
                className={`flex size-12 shrink-0 items-center justify-center rounded-[16px] text-[16px] font-medium leading-none ${profile.avatarClass}`}
              >
                {profile.letters}
              </div>

              {/* name + note */}
              <div className="flex flex-1 flex-col gap-[3px]">
                <div className="flex items-center gap-2">
                  <span className="text-[16px] font-medium leading-none text-[#1F2A24]">
                    {profile.name}
                  </span>
                  {profile.isDefault && (
                    <span className="rounded-full bg-primary-base px-2 py-[3px] text-[11px] font-medium leading-none tracking-[-0.02em] text-white">
                      Default
                    </span>
                  )}
                </div>
                <span className="text-[12px] leading-none tracking-[-0.02em] text-[#727E79]">
                  {profile.note}
                </span>
              </div>

              {/* edit button, opens this card for editing */}
              <button
                type="button"
                onClick={() => startEdit(profile.id)}
                aria-label={`Edit ${profile.name}`}
                className="flex size-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#F4F6F5]"
              >
                <img src={pencilIcon} alt="" className="size-[17px]" />
              </button>
            </div>

            {/* the boxes and buttons, only on the card being edited */}
            {editing === profile.id && (
              <div className="mt-4 flex flex-col gap-4 border-t border-[#EEF0EF] pt-4">
                <div className="flex gap-3">
                  {/* minimum */}
                  <label className="flex flex-1 flex-col gap-2">
                    <span className={labelStyle}>Minimum</span>
                    <div className={boxStyle}>
                      <input
                        value={draft.minimum}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            minimum: onlyDigits(e.target.value),
                          })
                        }
                        inputMode="numeric"
                        className="w-full bg-transparent outline-none"
                      />
                    </div>
                  </label>

                  {/* Super Wax price, shown with commas like 8,000 */}
                  <label className="flex flex-1 flex-col gap-2">
                    <span className={labelStyle}>Super Wax price</span>
                    <div className={boxStyle}>
                      ₦
                      <input
                        value={
                          draft.price
                            ? Number(draft.price).toLocaleString('en-US')
                            : ''
                        }
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            price: onlyDigits(e.target.value),
                          })
                        }
                        inputMode="numeric"
                        className="w-full bg-transparent outline-none"
                      />
                    </div>
                  </label>
                </div>

                {/* cancel and save, save is grey until both boxes are filled in */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={cancel}
                    className="h-[44px] flex-1 rounded-[60px] border border-[#848E89] text-[14px] font-semibold leading-none text-[#1F2A24]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={save}
                    disabled={!canSave}
                    className="h-[44px] flex-1 rounded-[60px] bg-primary-base text-[14px] font-semibold leading-none text-white disabled:opacity-50"
                  >
                    Save changes
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* add a profile button, does nothing yet */}
      <button
        type="button"
        className="flex h-[54px] w-full items-center justify-center gap-2 rounded-[40px] border border-dashed border-[#848E89] bg-white text-[16px] font-medium leading-none text-[#1F2A24]"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 3v10M3 8h10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        Add a profile
      </button>
    </div>
  );
}
