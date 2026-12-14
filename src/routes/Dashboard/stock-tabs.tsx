import { NavLink } from 'react-router';

// Shared by the Products, Locations and Transfers pages.
const TABS = [
  { label: 'Products', to: '/products' },
  { label: 'Locations', to: '/locations' },
  { label: 'Transfers', to: '/transfers' },
];

interface StockTabsProps {
  // Stretch the tabs across the full width (used on mobile)
  fullWidth?: boolean;
}

export default function StockTabs({ fullWidth = false }: StockTabsProps) {
  return (
    <nav
      aria-label="Stock sections"
      className={`rounded-full bg-[#E3F1E8] p-1 ${
        fullWidth ? 'flex w-full' : 'inline-flex'
      }`}
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `rounded-full px-5 py-2 text-sm font-medium md:px-4 md:py-1.5 md:text-[13px] transition-colors ${
              fullWidth ? 'flex-1 text-center' : ''
            } ${
              isActive
                ? 'bg-primary-base text-white'
                : 'text-[#4B6B58] hover:text-[#1F2A24]'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
