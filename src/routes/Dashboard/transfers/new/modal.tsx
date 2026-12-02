import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  grabHandle?: boolean; // short grey bar on top of the mobile sheet
  children: ReactNode;
}

// A popup on desktop and a bottom sheet on mobile.
// It uses the browser's built-in <dialog>, so Escape and focus handling come for free.
export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  grabHandle = false,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // Clicking the dark area outside the white box closes it
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-auto max-h-[85vh] w-[calc(100%-2rem)] max-w-[480px] rounded-3xl bg-background-main p-0 backdrop:bg-black/40 max-md:mx-0 max-md:mb-0 max-md:mt-auto max-md:w-full max-md:max-w-none max-md:rounded-b-none"
    >
      <div className="p-5 md:p-6">
        {grabHandle && (
          <div
            aria-hidden="true"
            className="mx-auto -mt-2 mb-3 h-1 w-10 rounded-full bg-border-default md:hidden"
          />
        )}

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-text-primary">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-b3-regular text-text-secondary">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background-card text-text-primary"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}
