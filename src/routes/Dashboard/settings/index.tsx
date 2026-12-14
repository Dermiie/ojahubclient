import { NavLink, Outlet, useNavigate } from "react-router";
import { IoChevronBackOutline } from "react-icons/io5";

const tabs = [
  { full: "Business profile", short: "Business", to: "business-profile" },
  { full: "Billing and plan", short: "Billing", to: "billings" },
  { full: "Payout", short: "Payout", to: "payout" },
  { full: "Account and security", short: "Account", to: "account-security" },
];

export default function SettingsLayout() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="flex size-11.5 shrink-0 items-center justify-center rounded-full border border-border-default md:hidden"
        >
          <IoChevronBackOutline className="size-5" />
        </button>

        <h1 className="text-[24px] font-bold md:text-4xl md:font-semibold">
          Settings
        </h1>
      </div>

      {/* tabs */}
      <nav className="flex w-full justify-between gap-1 rounded-full bg-gray-100 p-1 md:inline-flex md:w-auto md:justify-start">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full px-3 py-2 text-xs transition md:px-4 md:text-sm ${
                isActive
                  ? "bg-green-700 text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`
            }
          >
            <span className="md:hidden">{tab.short}</span>
            <span className="hidden md:inline">{tab.full}</span>
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </div>
  );
}
