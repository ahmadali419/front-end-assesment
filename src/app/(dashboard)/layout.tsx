import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { LiveProvider } from "@/components/providers/live-provider";
import { SessionProvider } from "@/components/providers/session-provider";
import { AppShell } from "@/components/templates/app-shell";
import { getCurrentSession } from "@/server/current-session";

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  const session = await getCurrentSession();
  if (!session) redirect("/login?reason=expired");
  return (
    <SessionProvider initialSession={session}>
      <LiveProvider>
        <AppShell>{children}</AppShell>
      </LiveProvider>
    </SessionProvider>
  );
};

export default DashboardLayout;
