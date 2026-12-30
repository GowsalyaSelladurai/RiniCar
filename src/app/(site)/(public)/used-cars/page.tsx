import type { Metadata } from "next";
import { UsedCarsListView } from "@portals/public/features/used-cars/UsedCarsListView";

export const metadata: Metadata = {
  title: "Used Cars | RINI CAR CARE",
  description:
    "Browse certified pre-owned vehicles at RINI CAR CARE with search, filters, and direct vehicle enquiries.",
};

export default function UsedCarsPage() {
  return <UsedCarsListView />;
}
