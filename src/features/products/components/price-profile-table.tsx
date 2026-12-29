// The table on the Price profile page: one row for each customer profile.
import pencilIcon from "../assets/icons/pencil.svg";
import type { PriceProfileEditor } from "../use-price-profile-editor";

// the same four columns for the header and every row
const columns =
  "grid grid-cols-[1fr_153px_209px_145px] items-center border-b-[0.81px] border-[#EEF0EF]";

// the look of the two boxes you type in when a row is being edited
const inputStyle =
  "h-[32px] rounded-[10px] border border-[#848E89] px-2 text-right text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary outline-none";

// the letters and colour of each little box, by the profile code
const LOOKS: Record<string, { letters: string; avatar: string }> = {
  retail: { letters: "R", avatar: "bg-[#F5F7F6] text-text-primary" },
  semi_wholesale: { letters: "SW", avatar: "bg-[#E7F3EC] text-primary-base" },
  bulk_importer: { letters: "BI", avatar: "bg-[#F6ECDF] text-[#6B4426]" },
};
// for a profile we do not know
const OTHER_AVATAR = "bg-[#F5F7F6] text-text-primary";

// keep only the numbers when someone types
const onlyDigits = (text: string) => text.replace(/\D/g, "");

export default function PriceProfileTable({
  editor,
  productName,
}: {
  editor: PriceProfileEditor;
  productName: string;
}) {
  const { rows, editing, draft, setDraft, saving } = editor;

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
          <span className="truncate p-[9.738px] text-right text-[11px] font-medium leading-[1.3] tracking-[-0.02em] text-[#8A5A33]">
            {productName} price
          </span>
          <span />
        </div>

        {/* one row for each profile */}
        {rows.map((row) => {
          const { profile, price, minimum } = row;
          const isEditing = editing === profile._id;
          const look = LOOKS[profile.code];

          return (
            <div key={profile._id} className={columns}>
              {/* letter box, name and note */}
              <div className="flex items-center gap-[9.738px] px-[19.477px] py-[9.738px]">
                <span
                  className={`flex size-[35.707px] shrink-0 items-center justify-center rounded-[11.361px] text-[11px] font-medium leading-[1.3] tracking-[-0.02em] ${look?.avatar ?? OTHER_AVATAR}`}
                >
                  {look?.letters ?? profile.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="flex flex-col gap-[1.623px]">
                  <div className="flex items-center gap-[5.8px]">
                    <span className="text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary">
                      {profile.name}
                    </span>
                    {/* the green badge, only on the default profile */}
                    {profile.isDefault && (
                      <span className="rounded-full bg-primary-base px-[6.492px] py-[2.435px] text-[11px] font-medium leading-[1.3] tracking-[-0.02em] text-white">
                        Default
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] leading-[1.3] tracking-[-0.02em] text-text-secondary">
                    {profile.description}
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
                    aria-label={`${profile.name} minimum`}
                    className={`${inputStyle} w-[52px]`}
                  />
                </div>
              ) : (
                <span className="px-[9.738px] text-right text-[12px] leading-[1.3] tracking-[-0.02em] text-text-primary">
                  {minimum !== null ? `minimum of ${minimum}` : "Not set"}
                </span>
              )}

              {/* the price, a box when this row is being edited, shown with commas like 8,000 */}
              {isEditing ? (
                <div className="flex items-center justify-end gap-1 px-[9.738px] text-[12px] font-medium leading-[1.3] text-text-primary">
                  ₦
                  <input
                    value={
                      draft.price
                        ? Number(draft.price).toLocaleString("en-US")
                        : ""
                    }
                    onChange={(e) =>
                      setDraft({ ...draft, price: onlyDigits(e.target.value) })
                    }
                    inputMode="numeric"
                    aria-label={`${profile.name} price`}
                    className={`${inputStyle} w-[100px]`}
                  />
                </div>
              ) : (
                <span className="px-[9.738px] text-right text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary">
                  {price !== null ? `₦${price.toLocaleString("en-US")}` : "—"}
                </span>
              )}

              {/* the pencil button, opens this row for editing */}
              <div className="flex justify-end px-[19.477px] py-[10.956px]">
                <button
                  type="button"
                  onClick={() => editor.startEdit(row)}
                  disabled={saving}
                  aria-label={`Edit ${profile.name} profile`}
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
            onClick={editor.cancel}
            disabled={saving}
            className="h-[48px] rounded-[60px] border border-border-default px-6 text-[14px] font-semibold leading-[1.3] text-text-primary disabled:opacity-50"
          >
            Cancel
          </button>
          {/* grey until both boxes are filled in, and while it is saving */}
          <button
            type="button"
            onClick={editor.save}
            disabled={!editor.canSave || saving}
            className="h-[48px] rounded-[60px] bg-primary-base px-6 text-[14px] font-semibold leading-[1.3] text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      )}
    </div>
  );
}
