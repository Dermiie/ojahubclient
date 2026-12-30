import { Search, Bell } from 'lucide-react';
import UserMenu from './user-menu';

export default function Navbar() {
  return (
    <header className="hidden lg:flex h-[80px] w-full shrink-0 items-center justify-between border-b border-border-default bg-white px-4 sm:px-6 lg:px-8 sticky top-0 z-50">
      {/* Desktop Search */}
      <div className="flex h-[42px] w-[min(48vw,350px)] min-w-0 items-center gap-2 rounded-lg bg-gray-100 px-3 text-icon-grey sm:gap-3">
        <Search size={18} className="shrink-0 text-icon-grey" />

        <input
          type="text"
          placeholder="Search anything..."
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-text-tertiary"
        />
      </div>

      {/* Right Section */}
      <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-4">
        {/* Notifications */}
        <button
          aria-label="Notifications"
          className="rounded-[5px] border bg-white p-[3px]"
        >
          <Bell size={21} className="text-icon-grey" />
        </button>

        {/* User Profile: opens the account menu */}
        <UserMenu />
      </div>
    </header>
  );
}
