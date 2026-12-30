import type { Metadata } from "next";
import { AdminNotificationsView } from "@portals/admin/features/notifications/AdminNotificationsView";

export const metadata: Metadata = {
  title: "Notifications | RINI CAR CARE Admin",
  description:
    "View and manage in-portal alerts for bookings and customer enquiries.",
};

export default function AdminNotificationsPage() {
  return <AdminNotificationsView />;
}
