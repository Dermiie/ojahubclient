import { useNavigate } from "react-router";
import { useState } from "react";
import ChangePasswordModal from "./change-password-modal";

const user = {
  initials: "AO",
  fullName: "Adaeze Okonkwo",
  role: "Owner",
  business: "Adaeze Fabrics",
  phone: "+234 803 000 0000",
  phoneVerified: true,
  email: "adaeze@example.com",
};

const pillButton =
  "rounded-full border border-[#d5dad7] bg-white px-4 py-2 md:px-5 text-[13px] md:px-3.5 md:py-1.5 md:text-[14px] font-bold text-[#1c2a22] " +
  "transition-colors hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d8a57]";

const cardClass = "rounded-2xl border border-[#e3e7e4] bg-white p-4";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2d8a57]";

/* ---------- Icons ---------- */

const svgProps = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const LockIcon = ({ className = "" }: { className?: string }) => (
  <svg {...svgProps} className={className}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const MonitorIcon = ({ className = "" }: { className?: string }) => (
  <svg {...svgProps} className={className}>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </svg>
);

const PhoneIcon = ({ className = "" }: { className?: string }) => (
  <svg {...svgProps} className={className}>
    <rect x="7" y="2" width="10" height="20" rx="2" />
    <path d="M11 18h2" />
  </svg>
);

const CheckIcon = ({ className = "" }: { className?: string }) => (
  <svg {...svgProps} strokeWidth={3} className={className}>
    <path d="m5 12 5 5 9-10" />
  </svg>
);

const ChevronRight = () => (
  <svg {...svgProps} className="h-4 w-4 shrink-0 text-[#6b7771]">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

/* ---------- Desktop pieces ---------- */

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-[#e3e7e4] py-2.5 last:border-b-0 last:pb-0">
      <p className="text-[12px] text-[#6b7771]">{label}</p>
      <p className="text-[12px] font-bold text-[#1c2a22]">{value}</p>
    </div>
  );
}

function SecurityRow({
  icon,
  title,
  subtitle,
  action,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[#e3e7e4] py-2.5 last:border-b-0 last:pb-0">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#e6f1ea] text-[#2d8a57]">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-bold text-[#1c2a22]">{title}</p>
        <p className="text-[12px] text-[#6b7771]">{subtitle}</p>
      </div>
      <button type="button" onClick={onClick} className={pillButton}>
        {action}
      </button>
    </div>
  );
}

/* ---------- Mobile pieces ---------- */

function MobileRow({
  icon,
  title,
  subtitle,
  badge,
  onClick,
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle: React.ReactNode;
  badge?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "flex w-full items-center gap-3 border-b border-[#e3e7e4] px-4 py-3.5 text-left last:border-b-0 " +
        "hover:bg-[#f8faf9] " +
        focusRing
      }
    >
      {icon && (
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#e6f1ea] text-[#2d8a57]">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] text-[#6b7771]">
          {icon ? "" : title}
        </span>
        {icon && (
          <span className="block text-[15px] font-semibold text-[#1c2a22]">
            {title}
          </span>
        )}
        <span className="flex flex-wrap items-center gap-2">
          <span
            className={
              icon
                ? "text-[12px] text-[#6b7771]"
                : "text-[16px] font-semibold text-[#1c2a22]"
            }
          >
            {subtitle}
          </span>
          {badge}
        </span>
      </span>
      <ChevronRight />
    </button>
  );
}

export default function AccountSecurity() {
  const navigate = useNavigate();
  // TODO: wire these up to your routes / API
  const handleEdit = () => {};
  const handleChangePassword = () => {
    navigate("/settings/account-security/change-password");
  };
  const handleManageDevices = () => {};
  const handleLogout = () => {};

  const [showModal, setShowModal] = useState(false);

  return (
    <div className="font-['DM_Sans',sans-serif]">
      {/* ================= MOBILE ================= */}
      <div className="flex min-h-[75vh] flex-col gap-4 md:hidden">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#2d7a4f] text-[18px] md:text-[28px] font-bold text-white"
          >
            {user.initials}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[17px] font-bold text-[#1c2a22]">
              {user.fullName}
            </h2>
            <p className="truncate text-[13px] text-[#6b7771]">
              {user.role} · {user.business}
            </p>
          </div>
          <button type="button" onClick={handleEdit} className={pillButton}>
            Edit
          </button>
        </div>

        {/* Contact details */}
        <section className="overflow-hidden rounded-2xl border border-[#e3e7e4] bg-white">
          <MobileRow
            title="Phone number"
            subtitle={user.phone}
            onClick={handleEdit}
            badge={
              user.phoneVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f1ea] px-2 py-0.5 text-[11px] font-bold text-[#2d8a57]">
                  <CheckIcon className="h-2.5 w-2.5" />
                  Verified
                </span>
              )
            }
          />
          <MobileRow title="Email" subtitle={user.email} onClick={handleEdit} />
        </section>

        {/* Security */}
        <section className="overflow-hidden rounded-2xl border border-[#e3e7e4] bg-white">
          <MobileRow
            icon={<LockIcon className="h-4 w-4" />}
            title="Change password"
            subtitle="Changed 2 months ago"
            onClick={handleChangePassword}
          />
          <MobileRow
            icon={<PhoneIcon className="h-4 w-4" />}
            title="Logged-in devices"
            subtitle="This phone and 1 laptop"
            onClick={handleManageDevices}
          />
        </section>

        {/* Log out pinned to the bottom */}
        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-full border border-[#e5322d] bg-white py-3 text-[15px] font-bold text-[#e5322d] transition-colors hover:bg-[#fdeeed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5322d]"
          >
            Log out
          </button>
          <p className="mt-3 text-center text-[11px] text-[#6b7771]">
            OjaHub v1.0
          </p>
        </div>
      </div>

      {/* ================= DESKTOP ================= */}
      <div className="hidden items-start gap-5 md:grid md:grid-cols-[1fr_2fr]">
        {/* Profile card */}
        <section className="flex flex-col items-center rounded-2xl bg-[#f7eadc] p-5 text-center">
          <div
            aria-hidden="true"
            className="grid h-17.75 w-17.75 place-items-center rounded-full border-2 border-white bg-[#2d7a4f] text-[25px] font-bold text-white shadow-sm"
          >
            {user.initials}
          </div>
          <h2 className="mt-3 text-[17px] font-bold text-[#1c2a22]">
            {user.fullName}
          </h2>
          <p className="text-[11px] text-[#6b7771]">
            {user.role} · {user.business}
          </p>
          {user.phoneVerified && (
            <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#2d8a57]">
              <CheckIcon className="h-2.5 w-2.5" />
              Phone verified
            </span>
          )}
        </section>

        {/* Right column */}
        <div className="grid gap-4">
          <section className={cardClass}>
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold text-[#1c2a22]">
                Your details
              </h2>
              <button
                type="button"
                onClick={handleEdit}
                className={`${pillButton} text-[14px]`}
              >
                Edit
              </button>
            </div>
            <div className="mt-2 ">
              <DetailRow label="Full name" value={user.fullName} />
              <DetailRow label="Phone number" value={user.phone} />
              <DetailRow label="Email" value={user.email} />
            </div>
          </section>

          <section className={cardClass}>
            <h2 className="text-[16px] font-bold text-[#1c2a22]">Security</h2>
            <div className="mt-2">
              <div>
                <SecurityRow
                  icon={<LockIcon className="h-5 w-5" />}
                  title="Password"
                  subtitle="Changed 2 months ago"
                  action="Change password"
                  onClick={() => setShowModal(true)}
                />
                <ChangePasswordModal
                  open={showModal}
                  onClose={() => setShowModal(false)}
                />
              </div>
              <SecurityRow
                icon={<MonitorIcon className="h-5 w-5" />}
                title="Logged-in devices"
                subtitle="This computer and 1 phone"
                action="Manage"
                onClick={handleManageDevices}
              />
            </div>
          </section>

          <div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-[#e5322d] bg-white w-31.25 px-2.5 py-3 text-[14px] font-bold text-[#e5322d] transition-colors hover:bg-[#fdeeed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5322d]"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
