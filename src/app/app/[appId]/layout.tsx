import { AppShellClient } from "@/components/layout/AppShellClient";
import { Id } from "@/convex/_generated/dataModel";

export default async function AppLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ appId: string }>;
}) {
  const { appId } = await params;

  return (
    <AppShellClient appId={appId as Id<"apps">}>
      {children}
    </AppShellClient>
  );
}
