// The one save button that stays at the bottom of the screen on mobile, on the Edit page.

// the page tells us what to do when the button is clicked
type Props = {
  // true while the changes are being sent to the server
  saving?: boolean;
  onSave: () => void;
};

export default function EditProductBottomBar({ saving = false, onSave }: Props) {
  return (
    // mobile view
    <div
      data-bottom-bar
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-background-main px-[18px] pb-[26px] pt-[14px] lg:hidden"
    >
      {/* locked while saving, so nobody taps twice */}
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="flex w-full items-center justify-center rounded-[60px] bg-primary-base px-[10px] py-[14px] text-[14px] font-semibold leading-[1.3] text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save product"}
      </button>
    </div>
  );
}