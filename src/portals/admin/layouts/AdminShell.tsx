"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Car,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Cog,
  Droplets,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { BRAND_INFO } from "@shared/constants/brand";
import { UserRole } from "@shared/enums";
import { cn } from "@shared/utils/cn";
import { ACTIVE_PILL } from "@shared/constants/navStyles";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";
import { Badge, Button, Card, Skeleton } from "@shared/components/ui";
import { AUTOMOTIVE_EASE } from "@shared/components/motion/MotionPrimitives";

interface AdminNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "All Cars", href: "/admin/all-cars", icon: CarFront },
  { label: "Service Management", href: "/admin/services", icon: Wrench },
  { label: "Wash Management", href: "/admin/washes", icon: Droplets },
  { label: "Used Cars", href: "/admin/cars", icon: Car },
  { label: "Spare Parts", href: "/admin/parts", icon: Cog },
  { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  { label: "Notifications", href: "/admin/notifications", icon: Bell },
  { label: "Reports", href: "/admin/reports", icon: BarChart3 },
  {
    label: "Staff",
    href: "/admin/staff",
    icon: Users,
    superAdminOnly: true,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    superAdminOnly: true,
  },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const {
    isAuthHydrated,
    isAuthenticated,
    isSuperAdmin,
    session,
    logout,
    canAccessRoute,
  } = useAdminAuth();
  const { notifications } = useAppStore();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (isAuthHydrated && !isAuthenticated) {
      router.replace("/admin/login");
    }
  }, [isAuthHydrated, isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    router.replace("/admin/login");
  };

  if (!isAuthHydrated || !isAuthenticated || !session) {
    return (
      <div className="min-h-screen bg-transparent p-6 space-y-4">
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-64 md:col-span-3 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  const routeAllowed = canAccessRoute(pathname);

  const renderNavLinks = (isMobile: boolean) => (
    <nav aria-label="Admin Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {ADMIN_NAV_ITEMS.map((item) => {
        if (item.superAdminOnly && !isSuperAdmin) {
          return null;
        }
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => isMobile && setMobileOpen(false)}
            title={!isMobile && collapsed ? item.label : undefined}
            className={cn(
              "relative isolate flex items-center gap-3 rounded-full px-4 py-2.5 text-sm text-white transition-colors",
              isActive
                ? "font-semibold"
                : "font-normal hover:bg-[#3B82F6]/15",
              !isMobile && collapsed && "justify-center px-2"
            )}
            aria-current={isActive ? "page" : undefined}
          >
            {isActive && (
              <motion.span
                aria-hidden="true"
                layoutId={isMobile ? "admin-nav-mobile" : "admin-nav-desktop"}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 32 }
                }
                style={{ borderRadius: 9999 }}
                className={cn("absolute inset-0 -z-10", ACTIVE_PILL)}
              />
            )}
            <Icon className="h-4 w-4 shrink-0" />
            {(isMobile || !collapsed) && (
              <span className="flex-1 truncate">{item.label}</span>
            )}
            {(isMobile || !collapsed) &&
              item.href === "/admin/notifications" &&
              unreadCount > 0 && (
                <span className="rounded-full bg-[#104E78] text-white border border-white/40 px-2 py-0.5 text-[10px] font-bold">
                  {unreadCount}
                </span>
              )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="h-[100dvh] flex overflow-hidden bg-transparent text-white">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col h-full overflow-hidden bg-[#090E14]/78 backdrop-blur-xl text-white border-r border-white/18 transition-all duration-200 shrink-0",
          collapsed ? "w-[76px]" : "w-64"
        )}
      >
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#14405F] shrink-0">
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-2.5 min-w-0",
              collapsed && "justify-center w-full"
            )}
          >
            <div className="relative h-9 w-9 rounded-lg overflow-hidden border border-[#879EAF]/50 bg-[#D8DDE2] shrink-0">
              <Image
                src={BRAND_INFO.logoSrc}
                alt={BRAND_INFO.name}
                fill
                sizes="36px"
                className="object-cover scale-110"
              />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-display text-sm font-extrabold tracking-tight text-white truncate">
                  {BRAND_INFO.name}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white">
                  Admin Portal
                </p>
              </div>
            )}
          </Link>
        </div>

        {renderNavLinks(false)}

        <div className="p-3 border-t border-[#14405F] shrink-0">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="w-full flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-medium text-white hover:bg-[#14405F] hover:text-white transition-colors cursor-pointer"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse Menu</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#0E2E48]/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={prefersReduced ? { opacity: 0 } : { x: -280 }}
              animate={{ x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: -280 }}
              transition={{ duration: 0.25, ease: AUTOMOTIVE_EASE }}
              className="relative z-10 w-72 max-w-[85vw] bg-[#0E2E48] text-white flex flex-col h-full shadow-2xl"
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-[#14405F]">
                <div className="flex items-center gap-2.5">
                  <div className="relative h-9 w-9 rounded-lg overflow-hidden border border-[#879EAF]/50 bg-[#D8DDE2]">
                    <Image
                      src={BRAND_INFO.logoSrc}
                      alt={BRAND_INFO.name}
                      fill
                      sizes="36px"
                      className="object-cover scale-110"
                    />
                  </div>
                  <div>
                    <p className="font-display text-sm font-extrabold">
                      {BRAND_INFO.name}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-white">
                      Admin Portal
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-white hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNavLinks(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Topbar */}
        <header className="shrink-0 z-30 h-16 bg-[#0B1118]/78 backdrop-blur-xl border-b border-white/18 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-xl border border-white/20 p-2 text-white hover:bg-white/10 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-base font-bold text-white">
                Workshop Administration
              </span>
              <Badge variant="info" size="sm" className="hidden sm:inline-flex">
                DEMO SESSION
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {/* Notification Bell */}
            <Link
              href="/admin/notifications"
              aria-label="View notifications"
              className="relative inline-flex items-center justify-center h-10 w-10 rounded-xl border border-white/15 bg-white/5 text-white hover:bg-white/15 transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            {/* Profile & Role Pill */}
            <div className="hidden sm:flex items-center gap-2.5 rounded-xl bg-white/8 border border-white/15 px-3 py-1.5">
              <div className="h-7 w-7 rounded-lg bg-[#104E78] text-white flex items-center justify-center text-xs font-bold">
                {session.user.fullName.charAt(0)}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-white">
                  {session.user.fullName}
                </p>
                <p className="text-[10px] font-normal text-white flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="h-3 w-3" />
                  {session.user.role === UserRole.SUPER_ADMIN
                    ? "Super Admin"
                    : "Admin/Staff"}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              leftIcon={<LogOut className="h-3.5 w-3.5" />}
            >
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8">
          {routeAllowed ? (
            children
          ) : (
            <Card variant="default" padding="lg" className="max-w-lg mx-auto text-center mt-8">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mb-3">
                <Lock className="h-6 w-6" />
              </div>
              <h1 className="font-display text-xl font-bold text-white">
                Super Admin Access Required
              </h1>
              <p className="text-sm text-[#CBD8E3] mt-1.5">
                Your current role ({session.user.role}) does not have permission
                to access Staff or sensitive Settings modules.
              </p>
              <div className="mt-5">
                <Link href="/admin">
                  <Button variant="primary" size="sm">
                    Return to Admin Home
                  </Button>
                </Link>
              </div>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}