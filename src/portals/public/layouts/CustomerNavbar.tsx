"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Clock,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { BRAND_INFO, CUSTOMER_NAV_ITEMS } from "@shared/constants/brand";
import { cn } from "@shared/utils/cn";
import { ACTIVE_PILL } from "@shared/constants/navStyles";
import { Button } from "@shared/components/ui/Button";
import { AUTOMOTIVE_EASE } from "@shared/components/motion/MotionPrimitives";

export function CustomerNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top utility bar */}
      <div className="bg-[#090E14]/82 backdrop-blur-xl text-white text-xs border-b border-white/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 truncate">
            <span className="inline-flex items-center gap-1.5 font-normal text-white">
              <Clock className="h-3.5 w-3.5 shrink-0 text-white" />
              <span className="hidden sm:inline">{BRAND_INFO.hours}</span>
              <span className="sm:hidden">Mon–Sat: 8:30 AM – 7:30 PM</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 font-normal text-white">
              <Phone className="h-3.5 w-3.5 text-white" />
              {BRAND_INFO.phone}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 font-normal text-white hover:underline transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Track Service</span>
            </Link>
            <span className="text-white/40 hidden sm:inline">|</span>
            <Link
              href="/admin/login"
              className="hidden sm:inline-flex items-center gap-1 font-normal text-white hover:underline transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main sticky navbar */}
      <nav
        aria-label="Primary Navigation"
        className="bg-[#0B1118]/78 backdrop-blur-xl border-b border-white/18 shadow-lg shadow-black/30"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 group shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <div className="relative h-11 w-11 sm:h-12 sm:w-12 rounded-xl overflow-hidden border border-[#879EAF]/50 shadow-xs bg-[#D8DDE2] shrink-0">
              <Image
                src={BRAND_INFO.logoSrc}
                alt={BRAND_INFO.name}
                fill
                sizes="48px"
                className="object-cover scale-110"
                priority
              />
            </div>
            <div className="leading-tight">
              <span className="block font-display text-base sm:text-lg font-extrabold tracking-tight text-white">
                {BRAND_INFO.name}
              </span>
              <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                {BRAND_INFO.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {CUSTOMER_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative isolate whitespace-nowrap rounded-full px-2.5 xl:px-5 py-2.5 text-sm text-white transition-colors",
                    isActive ? "font-semibold" : "font-normal hover:bg-[#3B82F6]/15"
                  )}
                >
                  {isActive && (
                    <motion.span
                      aria-hidden="true"
                      layoutId="customer-nav-active"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      style={{ borderRadius: 9999 }}
                      className={cn("absolute inset-0 -z-10", ACTIVE_PILL)}
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA + Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/service-booking"
              className={cn(
                "relative isolate hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 xl:px-5 py-2.5 text-sm font-semibold text-white"
              )}
            >
              <span
                aria-hidden="true"
                className={cn("absolute inset-0 -z-10 rounded-full", ACTIVE_PILL)}
              />
              <Wrench className="h-3.5 w-3.5" />
              Book Service
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={
                prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }
              }
              animate={{ opacity: 1, height: "auto" }}
              exit={
                prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }
              }
              transition={{ duration: 0.25, ease: AUTOMOTIVE_EASE }}
              className="lg:hidden overflow-hidden border-t border-white/12 bg-[#0B1118]/92 backdrop-blur-xl"
            >
              <div className="px-4 py-4 space-y-1.5">
                {CUSTOMER_NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-full border px-4 py-2.5 text-sm font-semibold text-white transition-colors",
                        isActive
                          ? ACTIVE_PILL
                          : "border-transparent hover:bg-[#3B82F6]/15"
                      )}
                    >
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                <div className="pt-3 mt-3 border-t border-white/12 flex flex-col gap-2">
                  <Link
                    href="/service-booking"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button
                      variant="primary"
                      fullWidth
                      leftIcon={<Wrench className="h-4 w-4" />}
                    >
                      Book Car Service
                    </Button>
                  </Link>
                  <Link
                    href="/admin/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-white hover:text-white"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin Portal Login</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}