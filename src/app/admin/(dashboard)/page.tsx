import type { Metadata } from "next";
import { AdminDashboardView } from "@portals/admin/features/dashboard/AdminDashboardView";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard | RINI CAR CARE",
  description:
    "Live workshop overview, KPIs, status breakdowns, and recent activity for RINI CAR CARE.",
};

export default function AdminHomePage() {
  return <AdminDashboardView />;
}
