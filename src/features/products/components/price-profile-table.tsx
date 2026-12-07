// The table on the Price profile page: one row for each customer profile.
import { useState } from 'react';
import pencilIcon from '../assets/icons/pencil.svg';
import { SAMPLE_PRODUCTS } from '../data/sample-data';

// the same four columns for the header and every row
const columns =
  'grid grid-cols-[1fr_153px_209px_145px] items-center border-b-[0.81px] border-[#EEF0EF]';

// the look of the two boxes you type in when a row is being edited
const inputStyle =
  'h-[32px] rounded-[10px] border border-[#848E89] px-2 text-right text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary outline-none';

// the three profiles, the look of each little letter box
const PROFILES = [
  {
    label: 'Retail',
    letters: 'R',
    note: 'Walk-in buyers',
    isDefault: true,
    avatar: 'bg-[#F5F7F6] text-text-primary',
  },
  {
    label: 'Semi-wholesale',
    letters: 'SW',
    note: 'Small shops',
    isDefault: false,
    avatar: 'bg-[#E7F3EC] text-primary-base',
  },
  {
    label: 'Bulk importer',
    letters: 'BI',
    note: 'Big orders',
    isDefault: false,
    avatar: 'bg-[#F6ECDF] text-[#6B4426]',
  },
];

// the prices come from Super Wax Ankara for now
const product = SAMPLE_PRODUCTS.find((item) => item.id === 'super-wax-ankara');

// the price and the minimum for one profile, Retail starts at 1
const tierFor = (label: string) => {
  const tier = product?.priceTiers?.find((item) => item.label === label);
  return {
    price: tier?.price ?? product?.retailPrice ?? 0,
    minimum: tier?.minimum ?? 1,
  };
};

// the starting price and minimum of every profile
const START_VALUES: Record<string, { price: number; minimum: number }> =
  Object.fromEntries(
    PROFILES.map((profile) => [profile.label, tierFor(profile.label)]),
  );

// keep only the numbers when someone types
const onlyDigits = (text: string) => text.replace(/\D/g, '');

export default function PriceProfileTable() {
  // the saved price and minimum for each profile
  const [values, setValues] = useState(START_VALUES);
  // which row is being edited, null means none
  const [editing, setEditing] = useState<string | null>(null);
  // what is typed in the boxes right now, not saved yet
  const [draft, setDraft] = useState({ price: '', minimum: '' });

  // pencil clicked: open that row and fill the boxes with its numbers
  const startEdit = (label: string) => {
    setEditing(label);
    setDraft({
      price: String(values[label].price),
      minimum: String(values[label].minimum),
    });
  };

  // cancel: close the row and throw away what was typed
  const cancel = () => setEditing(null);

  // the price must be above 0 and the minimum at least 1
  const canSave = Number(draft.price) > 0 && Number(draft.minimum) >= 1;

  // save: keep the typed numbers and close the row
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
    // desktop only for now, the mobile design comes later
    <div className="hidden lg:block">
      <div className="overflow-hidden rounded-[22.72px] border-[0.81px] border-[#E3E7E5] pt-[4.87px]">
        {/* the column names */}
        <div className={columns}>
          <span className="px-[19.477px] py-[9.738px] text-[11px] font-medium leading-[1.3] tracking-[-0.02em] text-[#8A5A33]">
            Profile
          </span>
          <span className="p-[9.738px] text-right text-[11px] font-medium leading-[1.3] tracking-[-0.02em] text-[#8A5A33]">
            No of products
          </span>
          <span className="p-[9.738px] text-right text-[11px] font-medium leading-[1.3] tracking-[-0.02em] text-[#8A5A33]">
            Super Wax price
          </span>
          <span />
        </div>

        {/* one row for each profile */}
        {PROFILES.map((profile) => {
          const { price, minimum } = values[profile.label];
          const isEditing = editing === profile.label;

          return (
            <div key={profile.label} className={columns}>
              {/* letter box, name and note */}
              <div className="flex items-center gap-[9.738px] px-[19.477px] py-[9.738px]">
                <span
                  className={`flex size-[35.707px] shrink-0 items-center justify-center rounded-[11.361px] text-[11px] font-medium leading-[1.3] tracking-[-0.02em] ${profile.avatar}`}
                >
                  {profile.letters}
                </span>
                <div className="flex flex-col gap-[1.623px]">
                  <div className="flex items-center gap-[5.8px]">
                    <span className="text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary">
                      {profile.label}
                    </span>
                    {/* the green badge, only on the default profile */}
                    {profile.isDefault && (
                      <span className="rounded-full bg-primary-base px-[6.492px] py-[2.435px] text-[11px] font-medium leading-[1.3] tracking-[-0.02em] text-white">
                        Default
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] leading-[1.3] tracking-[-0.02em] text-text-secondary">
                    {profile.note}
                  </span>
                </div>
              </div>

              {/* the minimum amount, a box when this row is being edited */}
              {isEditing ? (
                <div className="flex items-center justify-end gap-2 px-[9.738px] text-[12px] leading-[1.3] tracking-[-0.02em] text-text-primary">
                  minimum of
                  <input
                    value={draft.minimum}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        minimum: onlyDigits(e.target.value),
                      })
                    }
                    inputMode="numeric"
                    aria-label={`${profile.label} minimum`}
                    className={`${inputStyle} w-[52px]`}
                  />
                </div>
              ) : (
                <span className="px-[9.738px] text-right text-[12px] leading-[1.3] tracking-[-0.02em] text-text-primary">
                  minimum of {minimum}
                </span>
              )}

              {/* the price, a box when this row is being edited, shown with commas like 8,000 */}
              {isEditing ? (
                <div className="flex items-center justify-end gap-1 px-[9.738px] text-[12px] font-medium leading-[1.3] text-text-primary">
                  ₦
                  <input
                    value={
                      draft.price
                        ? Number(draft.price).toLocaleString('en-US')
                        : ''
                    }
                    onChange={(e) =>
                      setDraft({ ...draft, price: onlyDigits(e.target.value) })
                    }
                    inputMode="numeric"
                    aria-label={`${profile.label} price`}
                    className={`${inputStyle} w-[100px]`}
                  />
                </div>
              ) : (
                <span className="px-[9.738px] text-right text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary">
                  ₦{price.toLocaleString('en-US')}
                </span>
              )}

              {/* the pencil button, opens this row for editing */}
              <div className="flex justify-end px-[19.477px] py-[10.956px]">
                <button
                  type="button"
                  onClick={() => startEdit(profile.label)}
                  aria-label={`Edit ${profile.label} profile`}
                  className="flex size-[32.461px] items-center justify-center rounded-[9.738px] bg-[#F5F7F6]"
                >
                  <img src={pencilIcon} alt="" className="size-[12.984px]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cancel and Save changes, only while a row is being edited */}
      {editing && (
        <div className="mt-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={cancel}
            className="h-[48px] rounded-[60px] border border-border-default px-6 text-[14px] font-semibold leading-[1.3] text-text-primary"
          >
            Cancel
          </button>
          {/* grey until both boxes are filled in */}
          <button
            type="button"
            onClick={save}
            disabled={!canSave}
            className="h-[48px] rounded-[60px] bg-primary-base px-6 text-[14px] font-semibold leading-[1.3] text-white disabled:opacity-50"
          >
            Save changes
          </button>
        </div>
      )}
    </div>
  );
}
