import type { Metadata } from "next";
import { AdminEnquiriesView } from "@portals/admin/features/enquiries/AdminEnquiriesView";

export const metadata: Metadata = {
  title: "Enquiries Management | RINI CAR CARE Admin",
  description:
    "Review and manage Used Car, Spare Parts, and General customer enquiries.",
};

export default function AdminEnquiriesPage() {
  return <AdminEnquiriesView />;
}
