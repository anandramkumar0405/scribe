"use client";

import { useState } from "react";
import { Id } from "@/convex/_generated/dataModel";
import { AppIdProvider } from "@/components/providers/AppIdContext";
import { TopNav } from "./TopNav";
import { AIChatPanel } from "./AIChatPanel";

export function AppShellClient({
  appId,
  children,
}: {
  appId: Id<"apps">;
  children: React.ReactNode;
}) {
  const [panelOpen, setPanelOpen] = useState(false);

  return (
    <AppIdProvider appId={appId}>
      <div className="flex flex-col min-h-screen">
        <TopNav panelOpen={panelOpen} onTogglePanel={() => setPanelOpen((p) => !p)} />
        <div className="flex flex-1 pt-14">
          {panelOpen && <AIChatPanel />}
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </AppIdProvider>
  );
}
