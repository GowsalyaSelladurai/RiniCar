export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export const BRAND_INFO = {
  name: "RINI CAR CARE",
  tagline: "Multi Brand Car Service",
  description:
    "Precision multi-brand car servicing, professional detailing & wash, certified pre-owned vehicles, and quality-tested spare parts.",
  phone: "+91 98765 43210",
  whatsapp: "+91 98765 43210",
  email: "service@rinicarcare.in",
  address: "Plot 42, Auto Nagar Industrial Estate, Main Road, Chennai – 600032",
  hours: "Mon – Sat: 8:30 AM – 7:30 PM",
  sundayHours: "Sun: 9:30 AM – 2:00 PM (Wash & Delivery)",
  logoSrc: "/images/rini-logo.jpg",
} as const;

export const CUSTOMER_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Car Service", href: "/service-booking" },
  { label: "Car Wash", href: "/wash-booking" },
  { label: "Used Cars", href: "/used-cars" },
  { label: "Spare Parts", href: "/spare-parts" },
  { label: "Track Service", href: "/track" },
];
