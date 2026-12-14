// The Delete product popup. A box in the middle on desktop, a sheet from the bottom on mobile.
import closeIcon from "../assets/icons/close.svg";

type Props = {
  open: boolean;
  productName: string;
  // true while the server is deleting, so the buttons wait
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteProductDialog({
  open,
  productName,
  deleting,
  onClose,
  onConfirm,
}: Props) {
  // when it is closed, show nothing
  if (!open) return null;

  // close, but not while the server is still deleting
  const close = () => {
    if (!deleting) onClose();
  };

  return (
    // the dark green see-through background, clicking it closes the popup
    <div
      onClick={close}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#12432A]/55 lg:items-center"
    >
      {/* the white box, clicking inside it should not close it */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full flex-col gap-[18px] rounded-t-[32px] bg-white px-[18px] pb-[24px] pt-[34px] lg:w-[440px] lg:rounded-[32px] lg:p-[26px]"
      >
        {/* the small grab handle, mobile only */}
        <div className="absolute left-1/2 top-[12px] h-1 w-[44px] -translate-x-1/2 rounded-[2px] bg-border-default lg:hidden" />

        {/* the close button */}
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute right-[18px] top-[28px] flex size-[44px] items-center justify-center rounded-full bg-background-card lg:right-[26px] lg:top-[22px]"
        >
          <img src={closeIcon} alt="" className="size-4" />
        </button>

        {/* title and the question */}
        <div className="flex flex-col gap-2 pr-[56px]">
          <h2 className="text-[18px] font-bold leading-[1.3] text-text-primary">
            Delete product?
          </h2>
          <p className="text-[14px] leading-[1.4] tracking-[-0.02em] text-text-secondary">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-text-primary">
              {productName}
            </span>
            ? This cannot be undone.
          </p>
        </div>

        {/* the two buttons, equal halves */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={close}
            disabled={deleting}
            className="h-[46px] flex-1 cursor-pointer rounded-[60px] border border-border-default bg-white text-[16px] font-bold leading-[1.3] text-text-primary disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="h-[46px] flex-1 cursor-pointer rounded-[60px] bg-[#B42318] text-[16px] font-bold leading-[1.3] text-white disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}