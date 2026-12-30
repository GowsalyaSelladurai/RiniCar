import type { Metadata } from "next";
import { HomeView } from "@portals/public/features/home/HomeView";

export const metadata: Metadata = {
  title: "RINI CAR CARE | Multi Brand Car Service, Wash, Used Cars & Parts",
  description:
    "Book multi-brand car service or car wash online, track live service status with your tracking code, and explore inspected used cars and spare parts.",
};

export default function HomePage() {
  return <HomeView />;
}
