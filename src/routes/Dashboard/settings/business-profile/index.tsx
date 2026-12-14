import { useState } from "react";

type Profile = {
  name: string;
  phone: string;
  address: string;
  sells: string;
};

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

const labelClass = "text-[14px] md:text-[14px] font-medium text-[#1c2a22]";

const inputClass =
  "w-full rounded-xl border border-[#e3e7e4] bg-white px-4 py-3 md:px-3 md:py-2.5 " +
  "text-[16px] md:text-[14px] text-[#1c2a22] " +
  "focus:outline-none focus:border-[#2d8a57] focus:ring-1 focus:ring-[#2d8a57]";

export default function BusinessProfile() {
  const [profile, setProfile] = useState<Profile>({
    name: "Adaeze Fabrics",
    phone: "0803 000 0000",
    address: "Balogun Market, Lagos",
    sells: "Fabrics",
  });

  const update =
    (key: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setProfile((p) => ({ ...p, [key]: e.target.value }));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Saved", profile); // replace with your API call
  };

  return (
    <div className="grid gap-6 md:items-center md:flex font-['DM_Sans',sans-serif]">
      {/* Form card */}
      <form
        onSubmit={handleSave}
        className="md:rounded-2xl md:border md:border-[#e3e7e4] md:w-210 md:p-4"
      >
        <div className="hidden md:block">
          <h2 className="text-[13px] md:text-[24px] font-bold">
            Business profile
          </h2>
          <p className="text-[9px] md:text-[12px] text-[#6b7771]">
            Customers see these details on every invoice.
          </p>
        </div>

        {/* Logo block */}
        <div className="flex items-center gap-4 rounded-2xl bg-[#f7eadc] p-4 md:mt-3 md:gap-3 md:rounded-xl md:p-3">
          <div
            aria-hidden="true"
            className="grid h-16 w-16 md:h-11.25 md:w-11.25 shrink-0 place-items-center rounded-full bg-[#c68b59] text-[18px] font-bold text-[#101A14] md:text-[18px]"
          >
            {initials(profile.name)}
          </div>

          <div className="flex flex-1 flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="hidden md:block text-[9px] md:text-[14px] font-bold">
                Business logo
              </p>
              <p className="text-[11px] md:text-[12px] text-[#6b7771]">
                <span className="md:hidden">
                  Your logo appears on every invoice
                </span>
                <span className="hidden md:inline">
                  PNG or JPG, at least 200 × 200px
                </span>
              </p>
            </div>
            <button
              type="button"
              className="rounded-lg bg-white px-3 py-1.5 text-[13px] md:text-[15px] font-medium shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d8a57]"
            >
              Upload logo
            </button>
          </div>
        </div>

        {/* Fields */}
        <div className="mt-4 grid gap-4 md:mt-3 md:grid-cols-2 md:gap-3">
          <div className="flex flex-col gap-1.5 md:gap-1">
            <label htmlFor="name" className={labelClass}>
              Business name
            </label>
            <input
              id="name"
              className={inputClass}
              value={profile.name}
              onChange={update("name")}
            />
          </div>

          <div className="flex flex-col gap-1.5 md:gap-1">
            <label htmlFor="phone" className={labelClass}>
              Business phone
            </label>
            <input
              id="phone"
              type="tel"
              className={inputClass}
              value={profile.phone}
              onChange={update("phone")}
            />
          </div>

          <div className="flex flex-col gap-1.5 md:gap-1">
            <label htmlFor="address" className={labelClass}>
              Market or address
            </label>
            <input
              id="address"
              className={inputClass}
              value={profile.address}
              onChange={update("address")}
            />
          </div>

          <div className="flex flex-col gap-1.5 md:gap-1">
            <label htmlFor="sells" className={labelClass}>
              What you sell
            </label>
            <input
              id="sells"
              className={inputClass}
              value={profile.sells}
              onChange={update("sells")}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-6 flex flex-col gap-3 md:mt-4 md:flex-row-reverse md:justify-start md:border-t md:border-[#e3e7e4] md:pt-3">
          <button
            type="submit"
            className="rounded-full bg-[#2d8a57] px-6 py-3 text-[14px] md:py-2 md:text-[16px] font-bold text-white transition-colors hover:bg-[#25754a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d8a57]"
          >
            Save changes
          </button>
          <button
            type="button"
            className="rounded-full border border-[#d5dad7] bg-white px-6 py-3 text-[14px] md:py-2 md:text-[16px] font-bold transition-colors hover:bg-background-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d8a57]"
          >
            Back
          </button>
        </div>
      </form>

      {/* Invoice preview (desktop only) */}
      <aside
        aria-label="Invoice preview"
        className="relative hidden overflow-hidden rounded-2xl bg-[#143d2a] p-6 md:block md:w-112.5 md:min-h-95"
      >
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -right-16 h-56 w-56 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -right-6 h-72 w-72 rounded-full border border-white/10"
        />

        <p className="relative text-[13px] font-semibold text-[#CFE8D9]">
          How it looks on an invoice
        </p>

        <div className="relative mt-3 rounded-xl bg-white p-3">
          <div className="flex items-center gap-2">
            <div className="grid h-10.5 w-10.5 shrink-0 place-items-center rounded-full bg-[#c68b59] text-[15px] font-bold text-[#4a2c12]">
              {initials(profile.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[16px] font-bold">
                {profile.name || "Your business"}
              </p>
              <p className="truncate text-[12px] text-[#6b7771]">
                {[profile.address, profile.phone].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[#e3e7e4] pt-2 text-[13px]">
            <span className="text-[#6b7771]">Super Wax × 8</span>
            <span className="font-bold">₦85,000</span>
          </div>

          <button className="mt-2 w-full rounded-full bg-[#2d8a57] py-2 text-center text-[16px] font-bold text-white cursor-pointer">
            Pay 85,000
          </button>
        </div>
      </aside>
    </div>
  );
}
