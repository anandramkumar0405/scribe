"use client";

import { createContext, useContext } from "react";
import { Id } from "@/convex/_generated/dataModel";

const AppIdContext = createContext<Id<"apps"> | null>(null);

export function AppIdProvider({
  appId,
  children,
}: {
  appId: Id<"apps">;
  children: React.ReactNode;
}) {
  return <AppIdContext.Provider value={appId}>{children}</AppIdContext.Provider>;
}

export function useAppId(): Id<"apps"> {
  const id = useContext(AppIdContext);
  if (!id) throw new Error("useAppId must be used within AppIdProvider");
  return id;
}
