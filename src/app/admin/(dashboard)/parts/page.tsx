import type { Metadata } from "next";
import { AdminPartsView } from "@portals/admin/features/parts/AdminPartsView";

export const metadata: Metadata = {
  title: "Spare Parts Management | RINI CAR CARE Admin",
  description:
    "Add, edit, and manage spare parts inventory and stock at RINI CAR CARE.",
};

export default function AdminPartsPage() {
  return <AdminPartsView />;
}
