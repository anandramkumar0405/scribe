"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { useAppId } from "@/components/providers/AppIdContext";
import { AppSwitcher } from "./AppSwitcher";
import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "PRD", path: "prd" },
  { label: "Stack", path: "stack" },
  { label: "Knowledge", path: "knowledge" },
  { label: "Features", path: "features" },
];

export function TopNav({
  panelOpen,
  onTogglePanel,
}: {
  panelOpen: boolean;
  onTogglePanel: () => void;
}) {
  const appId = useAppId();
  const pathname = usePathname();

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-gray-200 flex items-center px-4 z-40">
      {/* Left: AI toggle */}
      <div className="flex-1 flex items-center">
        <button
          onClick={onTogglePanel}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
            panelOpen
              ? "bg-indigo-100 text-indigo-700"
              : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          )}
          aria-label="Toggle AI chat"
        >
          <MessageSquare size={16} />
          <span className="hidden sm:inline">AI</span>
        </button>
      </div>

      {/* Center: Tab nav */}
      <nav className="flex items-center gap-1">
        {TABS.map(({ label, path }) => {
          const href = `/app/${appId}/${path}`;
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={path}
              href={href}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-600 text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Right: App switcher + user */}
      <div className="flex-1 flex items-center justify-end gap-3">
        <AppSwitcher />
        <UserButton afterSignOutUrl="/sign-in" />
      </div>
    </header>
  );
}
