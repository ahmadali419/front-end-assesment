"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { goToLogin } from "@/lib/navigation";
import { createQueryClient } from "@/lib/query-client";

export const QueryProvider = ({ children }: { children: ReactNode }) => {
  const [client] = useState(() => createQueryClient(() => goToLogin("expired")));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
