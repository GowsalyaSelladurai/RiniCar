import type { Metadata } from "next";
import { AdminWashesView } from "@portals/admin/features/washes/AdminWashesView";

export const metadata: Metadata = {
  title: "Car Wash Management | RINI CAR CARE Admin",
  description:
    "Manage car wash bookings and update wash bay stages at RINI CAR CARE.",
};

export default function AdminWashesPage() {
  return <AdminWashesView />;
}
