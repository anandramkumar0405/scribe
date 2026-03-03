"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAppId } from "@/components/providers/AppIdContext";
import { Id } from "@/convex/_generated/dataModel";
import { useRouter } from "next/navigation";
import { ChevronDown, Plus, Check } from "lucide-react";

type AppItem = { _id: Id<"apps">; name: string };

export function AppSwitcher() {
  const appId = useAppId();
  const router = useRouter();
  const apps = useQuery(api.apps.list) as AppItem[] | undefined;
  const currentApp = apps?.find((a: AppItem) => a._id === appId);

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
      >
        <span className="max-w-[120px] truncate">{currentApp?.name ?? "..."}</span>
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-52 bg-white border border-gray-200 rounded-xl shadow-card z-50 overflow-hidden">
          <div className="p-1">
            {apps?.map((app: AppItem) => (
              <button
                key={app._id}
                onClick={() => {
                  router.push(`/app/${app._id}/prd`);
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
              >
                <span className="truncate">{app.name}</span>
                {app._id === appId && <Check size={14} className="text-indigo-600 shrink-0" />}
              </button>
            ))}
          </div>
          <div className="border-t border-gray-100 p-1">
            <button
              onClick={() => { router.push("/new-app"); setOpen(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors font-medium"
            >
              <Plus size={14} />
              Create new app
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
