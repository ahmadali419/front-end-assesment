import "server-only";
import { cookies } from "next/headers";
import type { SessionInfo } from "@/lib/domain";
import { getRuntime } from "./runtime";
import { SESSION_COOKIE } from "./session-cookie";

export const getCurrentSession = async (): Promise<SessionInfo | null> => {
  return getRuntime().sessions.get((await cookies()).get(SESSION_COOKIE)?.value);
};
