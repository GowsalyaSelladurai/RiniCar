import type { Metadata } from "next";
import { SparePartsListView } from "@portals/public/features/spare-parts/SparePartsListView";

export const metadata: Metadata = {
  title: "Spare Parts | RINI CAR CARE",
  description:
    "Browse tested used and refurbished car spare parts by part name, SKU, and compatible vehicle at RINI CAR CARE.",
};

export default function SparePartsPage() {
  return <SparePartsListView />;
}
