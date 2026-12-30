import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { BRAND_INFO, CUSTOMER_NAV_ITEMS } from "@shared/constants/brand";

const SERVICE_HIGHLIGHTS = [
  { label: "Multi-Brand General Service", href: "/service-booking" },
  { label: "AC, Brake & Suspension Care", href: "/service-booking" },
  { label: "Foam & Interior Detailing", href: "/wash-booking" },
  { label: "Certified Pre-Owned Cars", href: "/used-cars" },
  { label: "Tested Used Spare Parts", href: "/spare-parts" },
];

export function CustomerFooter() {
  const currentYear = 2026;

  return (
    <footer className="bg-[#090E14]/82 backdrop-blur-xl text-white mt-auto border-t border-white/18">
      <div className="metallic-divider" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-12 w-12 rounded-xl overflow-hidden border border-[#879EAF]/50 bg-[#D8DDE2] shrink-0">
                <Image
                  src={BRAND_INFO.logoSrc}
                  alt={BRAND_INFO.name}
                  fill
                  sizes="48px"
                  className="object-cover scale-110"
                />
              </div>
              <div>
                <span className="block font-display text-lg font-extrabold tracking-tight text-white">
                  {BRAND_INFO.name}
                </span>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                  {BRAND_INFO.tagline}
                </span>
              </div>
            </Link>
            <p className="text-sm font-normal text-white leading-relaxed">
              {BRAND_INFO.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#14405F] border border-[#879EAF]/25 px-3 py-1.5 text-xs text-white">
              <MessageCircle className="h-3.5 w-3.5 text-white" />
              <span>Live WhatsApp Status Updates</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {CUSTOMER_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm font-normal text-white hover:underline transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Services */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Our Services
            </h4>
            <ul className="space-y-2.5">
              {SERVICE_HIGHLIGHTS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm font-normal text-white hover:underline transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Workshop & Contact
            </h4>
            <ul className="space-y-3 text-sm text-white">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-white shrink-0 mt-0.5" />
                <span>{BRAND_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-white shrink-0" />
                <span>{BRAND_INFO.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-white shrink-0" />
                <span>{BRAND_INFO.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-white shrink-0 mt-0.5" />
                <div>
                  <p>{BRAND_INFO.hours}</p>
                  <p className="text-xs text-white mt-0.5">
                    {BRAND_INFO.sundayHours}
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-black/35">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white">
          <p>
            &copy; {currentYear} {BRAND_INFO.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/track" className="hover:text-white transition-colors">
              Track Booking
            </Link>
            <span className="text-white/40">•</span>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Staff & Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
