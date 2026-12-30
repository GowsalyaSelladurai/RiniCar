import type { Metadata } from "next";
import { AdminLoginView } from "@portals/admin/features/auth/AdminLoginView";

export const metadata: Metadata = {
  title: "Admin Login | RINI CAR CARE",
  description:
    "Sign in to the RINI CAR CARE Admin Portal (frontend-only demo authentication).",
};

export default function AdminLoginPage() {
  return <AdminLoginView />;
}
