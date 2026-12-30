import type { Metadata } from "next";
import { AdminSettingsView } from "@portals/admin/features/settings/AdminSettingsView";

export const metadata: Metadata = {
  title: "Workshop Settings | RINI CAR CARE Admin",
  description:
    "Configure RINI CAR CARE workshop contact details, hours, and demo preferences.",
};

export default function AdminSettingsPage() {
  return <AdminSettingsView />;
}
