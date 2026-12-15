// The Details part of the Add product form: photo, product name, sold by and category.
import { useEffect, useRef, useState } from "react";
import { preparePhoto } from "@/lib/prepare-photo";
import cameraIcon from "../assets/icons/camera.svg";
import plusSmallIcon from "../assets/icons/plus-small.svg";
import SelectDropdown from "./select-dropdown";
import type { DropdownOption } from "./select-dropdown";

// the look of a small label above a field
const labelStyle =
  "text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary";

// the same label for the mobile view
const mobileLabelStyle =
  "text-[14px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary";

// the red message under a box that has a problem
const errorStyle =
  "text-[12px] leading-[1.3] tracking-[-0.02em] text-[#B42318]";

// the choices in the two drop-downs
const SOLD_BY_OPTIONS: DropdownOption[] = [
  { value: "bundle", label: "Bundle" },
  { value: "yard", label: "Yard" },
  { value: "piece", label: "Piece" },
];

// the 7 categories the backend accepts, the spelling must stay exactly like this
const CATEGORY_OPTIONS: DropdownOption[] = [
  { value: "Fabrics", label: "Fabrics" },
  { value: "Electronics", label: "Electronics" },
  { value: "Phones", label: "Phones" },
  { value: "Provision", label: "Provision" },
  { value: "Cosmetics", label: "Cosmetics" },
  { value: "Building Materials", label: "Building Materials" },
  { value: "Others", label: "Others" },
];

// the page gives us the values and a way to change each one
type Props = {
  name: string;
  onNameChange: (value: string) => void;
  // the message under the name box, empty when the name is fine
  nameError?: string;
  soldBy: string;
  onSoldByChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  // the message under the category box, empty when a category is picked
  categoryError?: string;
  photo: File | null;
  onPhotoChange: (file: File | null) => void;
  // the product's saved photo, only the Edit page gives this
  existingPhoto?: string;
};

export default function AddProductDetails({
  name,
  onNameChange,
  nameError,
  soldBy,
  onSoldByChange,
  category,
  onCategoryChange,
  categoryError,
  photo,
  onPhotoChange,
  existingPhoto,
}: Props) {
  // the hidden file input, the photo boxes click it to open the file picker
  const fileInput = useRef<HTMLInputElement>(null);
  const openPicker = () => fileInput.current?.click();

  // a temporary address so the browser can show the chosen photo
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!photo) {
      setPhotoUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  // what the photo box shows: a newly picked photo, else the saved one, else nothing
  const shownPhoto = photoUrl ?? existingPhoto ?? null;

  // the border of the name box is red when there is an error
  const nameBorder = nameError ? "border-[#B42318]" : "border-border-default";

  return (
    <>
      {/* the file picker, hidden, used by both views */}
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0] ?? null;
          e.target.value = "";
          // make every photo the same shape before the page gets it
          onPhotoChange(file ? await preparePhoto(file) : null);
        }}
      />

      {/* desktop view */}
      <div className="hidden flex-col gap-[16.23px] lg:flex">
        <h2 className="text-[14px] font-semibold leading-[1.3] tracking-[-0.02em] text-text-primary">
          Details
        </h2>

        {/* photo box and product name */}
        <div className="flex items-start gap-[12.98px]">
          <div className="relative w-[144px] shrink-0">
            {shownPhoto ? (
              // the photo, click it to change it
              <button
                type="button"
                aria-label="Change photo"
                onClick={openPicker}
                className="block h-[99px] w-full overflow-hidden rounded-[24px] bg-[#E3E7E5]"
              >
                <img
                  src={shownPhoto}
                  alt="Product"
                  className="size-full object-cover"
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={openPicker}
                className="flex w-full flex-col items-center gap-2 rounded-[24px] border-[1.5px] border-dashed border-[#848E89] bg-background-card px-5 py-6"
              >
                <img src={cameraIcon} alt="" className="size-6" />
                <span className="text-[12px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary">
                  Add photo
                </span>
              </button>
            )}

            {/* the green plus badge, shown whether or not a photo is picked */}
            <span className="pointer-events-none absolute -bottom-[4.35px] -right-[7.71px] flex size-7 items-center justify-center rounded-full border-[3px] border-white bg-primary-base">
              <img src={plusSmallIcon} alt="" className="size-3" />
            </span>
          </div>

          <label className="flex min-w-0 flex-1 flex-col gap-[5.68px]">
            <span className={labelStyle}>Product name</span>
            <div className="relative">
              {/* the space placeholder lets us show the two-colour hint while empty */}
              <input
                type="text"
                placeholder=" "
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                aria-invalid={!!nameError}
                className={`peer h-[42.2px] w-full rounded-[12.98px] border-[0.81px] ${nameBorder} bg-background-main px-[12.98px] text-[14px] leading-[1.3] tracking-[-0.02em] text-text-primary outline-none`}
              />
              <span className="pointer-events-none absolute left-[13.79px] top-1/2 hidden -translate-y-1/2 text-[14px] leading-[1.3] tracking-[-0.02em] text-text-secondary peer-placeholder-shown:block">
                <span className="text-text-primary">eg.</span> Super Wax Ankara
              </span>
            </div>
            {/* the error message, only when there is one */}
            {nameError && <span className={errorStyle}>{nameError}</span>}
          </label>
        </div>

        {/* sold by and category, these are divs not labels so a click on the list does not click twice */}
        <div className="grid grid-cols-2 gap-[11.36px]">
          <div className="flex flex-col gap-[5.68px]">
            <span className={labelStyle}>Sold by the</span>
            <SelectDropdown
              size="desktop"
              label="Sold by the"
              value={soldBy}
              onChange={onSoldByChange}
              options={SOLD_BY_OPTIONS}
            />
          </div>

          {/* aria-invalid here is how the page finds this box to scroll to it */}
          <div
            aria-invalid={!!categoryError}
            className="flex flex-col gap-[5.68px]"
          >
            <span className={labelStyle}>Category</span>
            <SelectDropdown
              size="desktop"
              label="Category"
              value={category}
              onChange={onCategoryChange}
              options={CATEGORY_OPTIONS}
              placeholder="Choose a category"
              error={!!categoryError}
            />
            {/* the error message, only when there is one */}
            {categoryError && (
              <span className={errorStyle}>{categoryError}</span>
            )}
          </div>
        </div>
      </div>

      {/* mobile view */}
      <div className="flex flex-col gap-[14px] pb-[21px] lg:hidden">
        {/* photo box and product name, items-start so the photo stays put when an error shows */}
        <div className="flex items-start gap-3">
          {/* the photo box with the green plus badge on its corner */}
          <div className="relative h-[76px] w-[91px] shrink-0">
            {shownPhoto ? (
              <button
                type="button"
                aria-label="Change photo"
                onClick={openPicker}
                className="size-full overflow-hidden rounded-[21.624px] bg-[#E3E7E5]"
              >
                <img
                  src={shownPhoto}
                  alt="Product"
                  className="size-full object-cover"
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={openPicker}
                className="flex size-full flex-col items-center justify-center gap-[7.208px] rounded-[21.624px] border-[1.351px] border-dashed border-[#848E89] bg-background-card px-[18.02px]"
              >
                <img src={cameraIcon} alt="" className="size-5" />
                <span className="text-[10px] font-medium leading-[1.3] tracking-[-0.02em] text-text-primary">
                  Add photo
                </span>
              </button>
            )}

            {/* the green plus badge, shown whether or not a photo is picked */}
            <span className="pointer-events-none absolute left-[80px] top-[55.5px] flex size-7 items-center justify-center rounded-full border-[3px] border-white bg-primary-base">
              <img src={plusSmallIcon} alt="" className="size-3" />
            </span>
          </div>

          <label className="flex min-w-0 flex-1 flex-col gap-[7px]">
            <span className={mobileLabelStyle}>Product name</span>
            <div className="relative">
              {/* the space placeholder lets us show the two-colour hint while empty */}
              <input
                type="text"
                placeholder=" "
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                aria-invalid={!!nameError}
                className={`peer h-[52px] w-full rounded-[16px] border ${nameBorder} bg-background-main px-[14px] text-[14px] leading-[1.3] tracking-[-0.02em] text-text-primary outline-none`}
              />
              <span className="pointer-events-none absolute left-[15px] top-1/2 hidden -translate-y-1/2 text-[14px] leading-[1.3] tracking-[-0.02em] text-text-secondary peer-placeholder-shown:block">
                <span className="text-text-primary">eg.</span> Super Wax Ankara
              </span>
            </div>
            {/* the error message, only when there is one */}
            {nameError && <span className={errorStyle}>{nameError}</span>}
          </label>
        </div>

        {/* sold by and category, no arrow icons on mobile */}
        <div className="grid grid-cols-2 gap-[10px]">
          <div className="flex flex-col gap-[7px]">
            <span className={mobileLabelStyle}>Sold by the</span>
            <SelectDropdown
              size="mobile"
              label="Sold by the"
              value={soldBy}
              onChange={onSoldByChange}
              options={SOLD_BY_OPTIONS}
            />
          </div>

          {/* aria-invalid here is how the page finds this box to scroll to it */}
          <div
            aria-invalid={!!categoryError}
            className="flex flex-col gap-[7px]"
          >
            <span className={mobileLabelStyle}>Category</span>
            <SelectDropdown
              size="mobile"
              label="Category"
              value={category}
              onChange={onCategoryChange}
              options={CATEGORY_OPTIONS}
              placeholder="Choose a category"
              error={!!categoryError}
            />
            {/* the error message, only when there is one */}
            {categoryError && (
              <span className={errorStyle}>{categoryError}</span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}