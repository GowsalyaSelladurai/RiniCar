import type { Metadata } from "next";
import { AdminAllCarsView } from "@portals/admin/features/all-cars/AdminAllCarsView";

export const metadata: Metadata = {
  title: "All Cars Management | RINI CAR CARE Admin",
  description:
    "Centralized vehicle registry, service/wash history, condition reports, and editable billing at RINI CAR CARE.",
};

export default function AdminAllCarsPage() {
  return <AdminAllCarsView />;
}
