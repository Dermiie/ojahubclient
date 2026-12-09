// A drop-down that looks like the rest of the form, used for Sold by and Category.
import { useEffect, useRef, useState } from "react";
import arrowDownIcon from "../assets/icons/arrow-down.svg";

// one choice in the list
export type DropdownOption = { value: string; label: string };

// the page gives us the picked value, the choices and a way to change it
type Props = {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  // the grey words shown before anything is picked
  placeholder?: string;
  // the desktop and mobile boxes have different sizes
  size: "desktop" | "mobile";
  // the name of the field, for screen readers
  label: string;
  // true when the box has a problem, it gets a red border
  error?: boolean;
};

// the closed box, the same sizes as the old drop-downs
const boxStyles = {
  desktop:
    "h-[42.2px] rounded-[12.98px] border-[0.81px] pl-[12.98px] pr-[22.72px]",
  mobile: "h-[52px] rounded-[16px] border pl-4 pr-7",
};

export default function SelectDropdown({
  value,
  onChange,
  options,
  placeholder,
  size,
  label,
  error,
}: Props) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  // the option that is picked right now
  const picked = options.find((option) => option.value === value);

  // the border is red when there is an error
  const borderColor = error ? "border-[#B42318]" : "border-border-default";

  // while the list is open: close it on a click outside, or on Esc
  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (e: MouseEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const closeOnEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEsc);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEsc);
    };
  }, [open]);

  // pick an option, then close the list
  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <div ref={wrapper} className="relative">
      {/* the closed box, tap it to open or close the list */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex w-full items-center border ${borderColor} bg-background-main text-left text-[14px] leading-[1.3] tracking-[-0.02em] text-text-secondary outline-none ${boxStyles[size]}`}
      >
        {picked ? picked.label : placeholder}
      </button>

      {/* the arrow, desktop only, it turns upside down when the list is open */}
      {size === "desktop" && (
        <img
          src={arrowDownIcon}
          alt=""
          className={`pointer-events-none absolute right-[22.72px] top-1/2 size-[21px] -translate-y-1/2 ${
            open ? "rotate-180" : ""
          }`}
        />
      )}

      {/* the list of choices */}
      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-[12.98px] border-[0.81px] border-border-default bg-background-main py-1 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
        >
          {options.map((option) => {
            const isPicked = option.value === value;

            return (
              <li key={option.value} role="option" aria-selected={isPicked}>
                <button
                  type="button"
                  onClick={() => pick(option.value)}
                  className={`flex w-full items-center justify-between px-[12.98px] py-[10px] text-left text-[14px] leading-[1.3] tracking-[-0.02em] hover:bg-background-card ${
                    isPicked
                      ? "font-medium text-[#257349]"
                      : "text-text-primary"
                  }`}
                >
                  {option.label}
                  {/* a small tick on the picked one */}
                  {isPicked && (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 7.5l3 3 6-6.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
