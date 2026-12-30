import type { Metadata } from "next";
import { AdminReportsView } from "@portals/admin/features/reports/AdminReportsView";

export const metadata: Metadata = {
  title: "Reports | RINI CAR CARE Admin",
  description:
    "Workshop summary counts, status breakdowns, and CSV export for RINI CAR CARE.",
};

export default function AdminReportsPage() {
  return <AdminReportsView />;
}
