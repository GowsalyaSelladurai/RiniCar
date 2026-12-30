import type { Metadata } from "next";
import { AdminCarsView } from "@portals/admin/features/cars/AdminCarsView";

export const metadata: Metadata = {
  title: "Used Cars Management | RINI CAR CARE Admin",
  description:
    "Add, edit, and manage pre-owned vehicle listings at RINI CAR CARE.",
};

export default function AdminCarsPage() {
  return <AdminCarsView />;
}
