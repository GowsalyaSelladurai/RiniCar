import type { Metadata } from "next";
import { WashBookingView } from "@portals/customer/features/car-wash/WashBookingView";

export const metadata: Metadata = {
  title: "Car Wash Booking | RINI CAR CARE",
  description:
    "Book Basic, Interior, Full, or Foam car wash packages online at RINI CAR CARE and receive an instant CW- tracking code.",
};

export default function WashBookingPage() {
  return <WashBookingView />;
}
