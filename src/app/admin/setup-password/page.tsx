import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SetupPasswordView } from "@portals/admin/features/auth/SetupPasswordView";

export const metadata: Metadata = {
  title: "Set Password | RINI CAR CARE",
  description: "Set your password to activate your RINI CAR CARE staff account.",
};

export default function SetupPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black/15" />}>
      <SetupPasswordView />
    </Suspense>
  );
}
