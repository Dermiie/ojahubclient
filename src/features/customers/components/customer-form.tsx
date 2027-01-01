// Add customer (/customers/new) and Edit customer (/customers/:customerId/edit). Desktop + Mobile
import { useEffect, useState } from "react";
import { ChevronLeft, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRICE_PROFILE_HINTS } from "../data/price-profiles";
import type { CustomerRecord, PriceProfile } from "../types/customer";
import { cn } from "@/lib/utils";
// Reads the backend's error message
import { parseApiError } from "@/api/api";

const PROFILES: PriceProfile[] = ["Retail", "Semi-wholesale", "Bulk importer"];

const PROFILE_SHORT: Record<PriceProfile, string> = {
  Retail: "R",
  "Semi-wholesale": "SW",
  "Bulk importer": "BI",
};

const FIELD_BOX =
  "flex h-[52px] w-full items-center overflow-hidden rounded-2xl border border-border-default bg-background-main transition-[border-color,box-shadow] focus-within:border-primary-base focus-within:ring-3 focus-within:ring-primary-base/20 data-invalid:border-destructive data-invalid:focus-within:ring-destructive/20";
const FIELD_INPUT =
  "h-full min-w-0 flex-1 bg-transparent px-4 text-[16px] tracking-[-0.02em] text-text-primary outline-none placeholder:text-text-tertiary";
const LABEL = "text-b2-medium text-text-primary";
const ERROR = "text-b3-regular text-destructive";

type NewCustomerFormProps = {
  onBack: () => void;
  onSave: (payload: {
    name: string;
    phone?: string;
    priceProfile: PriceProfile;
  }) => Promise<void> | void;
  initial?: CustomerRecord | null;
};

export default function NewCustomerForm({
  onBack,
  onSave,
  initial = null,
}: NewCustomerFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [priceProfile, setPriceProfile] =
    useState<PriceProfile>("Bulk importer");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  useEffect(() => {
    setName(initial?.name ?? "");
    // strip country code / leading zero so the "+234" prefix box stays clean
    setPhone(
      (initial?.phone ?? "")
        .replace(/\D/g, "")
        .replace(/^234/, "")
        .replace(/^0/, "")
        .slice(0, 10),
    );
    setPriceProfile(initial?.priceProfile ?? "Bulk importer");
    setError("");
    setNameError("");
    setPhoneError("");
    setSaving(false);
  }, [initial]);

  // validation protocol (required name + valid Nigerian mobile)
  const validate = (): boolean => {
    let valid = true;
    setNameError("");
    setPhoneError("");
    setError("");

    const trimmed = name.trim();
    if (!trimmed) {
      setNameError("Name or shop name is required.");
      valid = false;
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length > 0) {
      // Expect 10 digits after the +234 prefix (e.g. 8067712048). Second digit must also be 0 or 1 (070, 080, 081, 090, 091)
      if (!/^[789][01]\d{8}$/.test(digits)) {
        setPhoneError("Enter a valid Nigerian number, e.g. 8067712048");
        valid = false;
      }
    }

    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setSaving(true);
      setError("");
      const digits = phone.replace(/\D/g, "");
      // normalize to local display format used elsewhere (0XXXXXXXXXX)
      const formatted = digits
        ? `0${digits}`.replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3")
        : undefined;

      await onSave({
        name: name.trim(),
        phone: formatted,
        priceProfile,
      });
    } catch (err) {
      // show why the backend rejected the request
      const { message, fieldErrors } = parseApiError(err);
      const fields = Object.entries(fieldErrors).map(
        ([field, text]) => `${field}: ${text}`,
      );
      setError([message, ...fields].join(" · "));
    } finally {
      setSaving(false);
    }
  };

  const isEditing = Boolean(initial);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-9rem)] w-full max-w-160 flex-col gap-5 md:mx-0 md:min-h-0 md:max-w-none md:gap-6">
      {/* header structure + responsive title */}
      <header className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex size-11.5 items-center justify-center rounded-full border border-border-default text-text-primary hover:bg-background-card"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div>
          <h1 className="hidden text-xs text-text-secondary lg:block">
            Customers
          </h1>
          <h1 className="text-h4-bold text-text-primary lg:text-[27px]">
            {isEditing ? "Edit customer" : "New customer"}
          </h1>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-1 flex-col gap-6 md:flex-none md:rounded-[28px] md:border md:border-border-default md:p-6"
      >
        {/* name + number section  */}
        <div className="flex flex-col gap-4 md:rounded-3xl md:border md:border-border-default md:p-5">
          <p className="text-b2-regular text-[#4E331C] md:text-b3-regular md:text-text-secondary">
            Just a name and number. They never need to sign up or download
            anything.
          </p>

          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            {/* name */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="customer-name" className={LABEL}>
                Name or shop name
              </label>
              <div
                className={FIELD_BOX}
                data-invalid={nameError ? "" : undefined}
              >
                <input
                  id="customer-name"
                  type="text"
                  autoComplete="off"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError("");
                  }}
                  placeholder="e.g. Ngozi Fabrics Onitsha"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={
                    nameError ? "customer-name-error" : undefined
                  }
                  className={FIELD_INPUT}
                />
              </div>
              {nameError && (
                <p id="customer-name-error" role="alert" className={ERROR}>
                  {nameError}
                </p>
              )}
            </div>

            {/* whatsapp number */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="customer-phone" className={LABEL}>
                Whatsapp number
              </label>
              <div
                className={FIELD_BOX}
                data-invalid={phoneError ? "" : undefined}
              >
                <span className="flex h-full items-center bg-background-muted px-3 text-b2-medium text-text-primary">
                  NG +234
                </span>
                <input
                  id="customer-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 10));
                    if (phoneError) setPhoneError("");
                  }}
                  placeholder="8067712048"
                  aria-invalid={Boolean(phoneError)}
                  aria-describedby="customer-phone-help"
                  className={FIELD_INPUT}
                />
              </div>
              {phoneError ? (
                <p id="customer-phone-help" role="alert" className={ERROR}>
                  {phoneError}
                </p>
              ) : (
                <p
                  id="customer-phone-help"
                  className="text-b3-regular text-text-secondary"
                >
                  Invoices and payment links go here.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* price profiles — structure & style of Code B preserved */}
        <fieldset className="flex flex-col gap-2.5 justify-between">
          <legend className="mb-3 text-b1-medium font-semibold text-text-primary">
            Which prices do they get?
          </legend>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {PROFILES.map((profile) => {
              const selected = priceProfile === profile;
              return (
                <button
                  key={profile}
                  type="button"
                  onClick={() => setPriceProfile(profile)}
                  className={`flex sm:flex-col sm:items-start rounded-[20px] sm:rounded-[21px] sm:py-4.25 sm:px-3.75 sm:gap-2.25 py-3.5 px-4 gap-3.5 justify-between items-center border ${
                    selected
                      ? "border-[#12432a] bg-[#12432a] text-text-inverse"
                      : "border-border-default bg-background-main text-text-primary hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center sm:w-full sm:items-start justify-between gap-3.5 ">
                    {/* Price Profile Icon */}
                    <span
                      className={`flex size-10.5 justify-center items-center rounded-[14px] sm:rounded-[11.36px] sm:size-12.5 text-[14px] font-bold sm:font-semibold ${
                        selected
                          ? "bg-primary-light text-[#101A14]"
                          : "bg-primary-subtle text-primary-base"
                      }`}
                    >
                      {PROFILE_SHORT[profile]}
                    </span>

                    {/* Desktop selection Indicator */}
                    <span
                      className={cn(
                        "sm:flex size-5.75 shrink-0 items-center justify-center rounded-full border-2 hidden ",
                        selected
                          ? "border-primary-base bg-white"
                          : "border-border-strong",
                      )}
                    >
                      {selected && (
                        <span className="size-3 rounded-full bg-primary-base" />
                      )}
                    </span>

                    {/* Mobile Price Profile + Description */}
                    <div className="flex flex-col items-start gap-0.5 sm:hidden">
                      <p
                        className={`text-[15px] font-semibold ${
                          selected ? "text-text-inverse" : "text-text-primary"
                        }`}
                      >
                        {profile}
                      </p>
                      <p
                        className={`text-xs ${
                          selected ? "text-[#CFD5D2]" : "text-[#5F6B66]"
                        }`}
                      >
                        {PRICE_PROFILE_HINTS[profile]}
                      </p>
                    </div>
                  </div>

                  {/* Desktop Price Profile + Description */}
                  <div className="flex-col items-start gap-0.5 hidden sm:flex">
                    <p
                      className={`text-[18px] font-bold ${
                        selected ? "text-text-inverse" : "text-text-primary"
                      }`}
                    >
                      {profile}
                    </p>
                    <p
                      className={`text-[14px] font-normal ${
                        selected
                          ? "text-text-secondary-inverse"
                          : "text-text-secondary"
                      }`}
                    >
                      {PRICE_PROFILE_HINTS[profile]}
                    </p>
                  </div>

                  {/* Mobile selection Indicator */}
                  <span
                    className={cn(
                      "flex size-5.5 shrink-0 items-center justify-center rounded-full border-2 sm:hidden ",
                      selected
                        ? "border-primary-base bg-white"
                        : "border-border-strong",
                    )}
                  >
                    {selected && (
                      <span className="size-3 rounded-full bg-primary-base" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {/* action bar stacked full-width on mobile, row-reverse on tablet */}
        <div
          className={
            "mt-41.75 flex flex-col gap-2.5 pb-1 sm:mt-0 sm:flex-row-reverse sm:border-t-[0.69px] sm:border-border-subtle sm:pb-0 sm:pt-[12.47px] sm:gap-[8.31px] "
          }
        >
          {/* Save button */}
          <Button
            type="submit"
            disabled={saving}
            className="h-11.5 rounded-[60px] sm:gap-1.5 sm:py-3 sm:px-6.25 flex gap-2 px-2.5 py-3.5 text-[14px] sm:text-[16px] sm:font-bold sm:tracking-[-2%] font-semibold "
          >
            {saving && <LoaderCircle className="size-4 animate-spin" />}
            {isEditing ? "Save changes" : "Save customer"}
          </Button>

          {/* Cancel button */}
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="h-11.5 rounded-[60px] border border-border-default bg-transparent px-2.5 sm:px-4 sm:py-3 py-3.25 text-[14px] font-semibold sm:text-[16px] sm:font-bold sm:tracking-[-2%] sm:w-31.25 text-text-primary hover:bg-background-card "
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
