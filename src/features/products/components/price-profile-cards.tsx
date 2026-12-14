// Mobile list of price profiles (hidden on desktop, the table shows there)
import pencilIcon from "../assets/icons/pencil.svg";
import type { PriceProfileEditor } from "../use-price-profile-editor";

// the letters and colour of each little box, by the profile code
const LOOKS: Record<string, { letters: string; avatarClass: string }> = {
  retail: { letters: "R", avatarClass: "bg-[#F4F6F5] text-[#1F2A24]" },
  semi_wholesale: { letters: "SW", avatarClass: "bg-[#E7F3EC] text-[#257349]" },
  bulk_importer: { letters: "BI", avatarClass: "bg-[#F8ECDF] text-[#4E331C]" },
};
// for a profile we do not know
const OTHER_AVATAR = "bg-[#F4F6F5] text-[#1F2A24]";

// keep only the numbers when someone types
const onlyDigits = (text: string) => text.replace(/\D/g, "");

// the label above each box
const labelStyle = "text-[12px] leading-none tracking-[-0.02em] text-[#727E79]";

// the box you type in
const boxStyle =
  "flex h-[48px] items-center gap-1 rounded-[16px] border border-[#848E89] px-3 text-[16px] font-medium leading-none text-[#1F2A24]";

export default function PriceProfileCards({
  editor,
  productName,
}: {
  editor: PriceProfileEditor;
  productName: string;
}) {
  const { rows, editing, draft, setDraft, saving } = editor;

  return (
    <div className="flex flex-col gap-[18px] lg:hidden">
      {/* the profile cards */}
      <div className="flex flex-col gap-[10px]">
        {rows.map((row) => {
          const { profile, price, minimum } = row;
          const look = LOOKS[profile.code];

          return (
            <div
              key={profile._id}
              className="flex flex-col rounded-[22px] border border-[#D1D1D1] p-4"
            >
              {/* the card as it always looked */}
              <div className="flex items-center gap-[14px]">
                {/* letters box */}
                <div
                  className={`flex size-12 shrink-0 items-center justify-center rounded-[16px] text-[16px] font-medium leading-none ${look?.avatarClass ?? OTHER_AVATAR}`}
                >
                  {look?.letters ?? profile.name.slice(0, 2).toUpperCase()}
                </div>

                {/* name + note + the numbers of this product */}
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
                    {profile.description}
                  </span>
                  {/* the minimum and the price, or Not set */}
                  <span className="text-[12px] leading-none tracking-[-0.02em] text-[#727E79]">
                    {price !== null && minimum !== null
                      ? `minimum of ${minimum} · ₦${price.toLocaleString("en-US")}`
                      : "Not set"}
                  </span>
                </div>

                {/* edit button, opens this card for editing */}
                <button
                  type="button"
                  onClick={() => editor.startEdit(row)}
                  disabled={saving}
                  aria-label={`Edit ${profile.name}`}
                  className="flex size-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#F4F6F5]"
                >
                  <img src={pencilIcon} alt="" className="size-[17px]" />
                </button>
              </div>

              {/* the boxes and buttons, only on the card being edited */}
              {editing === profile._id && (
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

                    {/* the product price, shown with commas like 8,000 */}
                    <label className="flex flex-1 flex-col gap-2">
                      <span className={`${labelStyle} truncate`}>
                        {productName} price
                      </span>
                      <div className={boxStyle}>
                        ₦
                        <input
                          value={
                            draft.price
                              ? Number(draft.price).toLocaleString("en-US")
                              : ""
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
                      onClick={editor.cancel}
                      disabled={saving}
                      className="h-[44px] flex-1 rounded-[60px] border border-[#848E89] text-[14px] font-semibold leading-none text-[#1F2A24] disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={editor.save}
                      disabled={!editor.canSave || saving}
                      className="h-[44px] flex-1 rounded-[60px] bg-primary-base text-[14px] font-semibold leading-none text-white disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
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
