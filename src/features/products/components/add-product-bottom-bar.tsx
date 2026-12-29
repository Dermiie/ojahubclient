// The two save buttons that stay at the bottom of the screen on mobile.

// the page tells us what to do when a save button is clicked
type Props = {
  // true while the product is being sent to the server
  saving?: boolean;
  onSave: () => void;
  onSaveAndAddAnother: () => void;
};

export default function AddProductBottomBar({
  saving = false,
  onSave,
  onSaveAndAddAnother,
}: Props) {
  return (
    // mobile view
    <div
      data-bottom-bar
      className="fixed inset-x-0 bottom-0 z-30 flex flex-col gap-1 border-t border-border-subtle bg-background-main px-[18px] pb-[26px] pt-[14px] lg:hidden"
    >
      {/* both buttons are locked while saving, so nobody taps twice */}
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="flex w-full items-center justify-center rounded-[60px] bg-primary-base px-[10px] py-[14px] text-[14px] font-semibold leading-[1.3] text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save product"}
      </button>
      <button
        type="button"
        onClick={onSaveAndAddAnother}
        disabled={saving}
        className="flex w-full items-center justify-center rounded-[60px] border border-primary-base bg-background-main px-[10px] py-[14px] text-[14px] font-semibold leading-[1.3] text-primary-base disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save and add another"}
      </button>
    </div>
  );
}