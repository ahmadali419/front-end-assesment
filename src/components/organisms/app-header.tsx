import Link from "next/link";
import { UserMenu } from "./user-menu";

export const AppHeader = () => {
  return (
    <header className="border-b border-white/10 bg-gradient-to-r from-primary via-primary to-[#0a3f49] text-primary-foreground shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="block min-w-0 rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-white/60"
        >
          <span className="block truncate text-base font-semibold tracking-tight sm:text-lg">
            Service request operations
          </span>
          <span className="mt-0.5 block text-xs text-white/70">Operations control center</span>
        </Link>
        <UserMenu />
      </div>
    </header>
  );
};
