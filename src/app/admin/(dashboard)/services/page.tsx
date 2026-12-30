import type { Metadata } from "next";
import { AdminServicesView } from "@portals/admin/features/services/AdminServicesView";

export const metadata: Metadata = {
  title: "Service Management | RINI CAR CARE Admin",
  description:
    "Manage multi-brand car service bookings, status updates, and customer tracking logs.",
};

export default function AdminServicesPage() {
  return <AdminServicesView />;
}
