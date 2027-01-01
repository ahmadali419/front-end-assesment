"use client";

import { useQuery } from "@tanstack/react-query";
import { createContext, useContext, type ReactNode } from "react";
import { api } from "@/lib/api-client";
import type { SessionInfo } from "@/lib/domain";
import { can, type Permission } from "@/lib/permissions";
import { queryKeys } from "@/lib/query-keys";

const SessionContext = createContext<SessionInfo | null>(null);

export const SessionProvider = ({ initialSession, children }: { initialSession: SessionInfo; children: ReactNode }) => {
  const { data } = useQuery({
    queryKey: queryKeys.session,
    queryFn: ({ signal }) => api.me(signal),
    initialData: initialSession,
    refetchInterval: 60_000,
  });
  return <SessionContext value={data}>{children}</SessionContext>;
};

export const useSession = (): SessionInfo => {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside SessionProvider");
  return session;
};

export const useCan = (permission: Permission): boolean => {
  return can(useSession().user.role, permission);
};
