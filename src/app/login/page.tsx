import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/organisms/login-form";
import { AuthTemplate } from "@/components/templates/auth-template";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { getCurrentSession } from "@/server/current-session";

export const metadata: Metadata = { title: "Sign in" };

const NOTICES: Record<string, string> = {
  expired: "Your session has ended. Sign in again to continue.",
  "signed-out": "You are signed out.",
};

interface PageProps {
  searchParams: Promise<{ next?: string | string[]; reason?: string | string[] }>;
}

const LoginPage = async ({ searchParams }: PageProps) => {
  const { next, reason } = await searchParams;
  const redirectTo = safeRedirectPath(typeof next === "string" ? next : null);
  if (await getCurrentSession()) redirect(redirectTo);
  return (
    <AuthTemplate title="Sign in" notice={typeof reason === "string" ? NOTICES[reason] : undefined}>
      <LoginForm redirectTo={redirectTo} />
    </AuthTemplate>
  );
};

export default LoginPage;
