"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { ToastProvider } from "@shared/components/ui/Toast";
import { AppStoreProvider } from "@shared/context/AppStoreContext";
import { AdminAuthProvider } from "@portals/admin/context/AdminAuthContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AppStoreProvider>
          <AdminAuthProvider>{children}</AdminAuthProvider>
        </AppStoreProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
