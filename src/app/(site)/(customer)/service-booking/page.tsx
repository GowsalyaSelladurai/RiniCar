import type { Metadata } from "next";
import { ServiceBookingView } from "@portals/customer/features/service-booking/ServiceBookingView";

export const metadata: Metadata = {
  title: "Car Service Booking | RINI CAR CARE",
  description:
    "Book multi-brand car service online at RINI CAR CARE and receive an instant CS- tracking code.",
};

export default function ServiceBookingPage() {
  return <ServiceBookingView />;
}
