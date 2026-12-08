"use client";

import React from "react";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { AppProvider } from "@/hooks/useAppContext";
import { LenisProvider } from "@/components/layout/LenisProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AppProvider>
        <LenisProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </LenisProvider>
      </AppProvider>
    </SessionProvider>
  );
}
