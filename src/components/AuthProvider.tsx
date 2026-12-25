"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";
import { ProtectionProvider } from "@/context/ProtectionContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ProtectionProvider>{children}</ProtectionProvider>
    </SessionProvider>
  );
}
