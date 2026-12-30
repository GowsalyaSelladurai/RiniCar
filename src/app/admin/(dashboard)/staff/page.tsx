import type { Metadata } from "next";
import { AdminStaffView } from "@portals/admin/features/staff/AdminStaffView";

export const metadata: Metadata = {
  title: "Staff Management | RINI CAR CARE Admin",
  description: "Manage demo admin and staff roles at RINI CAR CARE.",
};

export default function AdminStaffPage() {
  return <AdminStaffView />;
}
