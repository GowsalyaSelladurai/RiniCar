
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Car,
  Cog,
  Droplets,
  MessageSquare,
  Wrench,
} from "lucide-react";

import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { useAppStore } from "@shared/context/AppStoreContext";

import {
  Badge,
  Button,
  Card,
  CardSkeleton,
} from "@shared/components/ui";

import { PageTransition } from "@shared/components/motion/MotionPrimitives";

import { DashboardKpiGrid } from "./DashboardKpiGrid";
import { DashboardInsightsCharts } from "./DashboardInsightsCharts";
import { StatusBreakdownCharts } from "./StatusBreakdownCharts";
import { DashboardRecentTables } from "./DashboardRecentTables";
import { DashboardActivityAndNotifications } from "./DashboardActivityAndNotifications";

const QUICK_ACTIONS = [
  {
    label: "View Service Bookings",
    href: "/admin/services",
    icon: Wrench,
  },
  {
    label: "View Wash Bookings",
    href: "/admin/washes",
    icon: Droplets,
  },
  {
    label: "View Used Cars",
    href: "/admin/cars",
    icon: Car,
  },
  {
    label: "View Spare Parts",
    href: "/admin/parts",
    icon: Cog,
  },
  {
    label: "View Enquiries",
    href: "/admin/enquiries",
    icon: MessageSquare,
  },
];

export function AdminDashboardView() {
  const { session } = useAdminAuth();
  const { isHydrated } = useAppStore();

  const [todayLabel, setTodayLabel] = useState<string>("");

  useEffect(() => {
    const formatted = new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date());

    const frame = requestAnimationFrame(() => {
      setTodayLabel(formatted);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Welcome Header & Quick Actions */}
        <Card variant="navy" padding="lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="silver"
                  className="bg-[#14405F] text-white border-[#879EAF]/30"
                >
                  {session?.user.role}
                </Badge>

                {todayLabel && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-white">
                    <Calendar className="h-3.5 w-3.5" />
                    {todayLabel}
                  </span>
                )}
              </div>

              <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
                Welcome back, {session?.user.fullName ?? "Admin"}
              </h1>

              <p className="text-sm text-white max-w-2xl">
                Live overview of multi-brand car servicing, car wash bays,
                pre-owned vehicles, spare parts, and customer enquiries from
                the shared store.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;

                return (
                  <Link key={action.href} href={action.href}>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Icon className="h-3.5 w-3.5" />}
                      className="bg-[#14405F] text-white border-[#879EAF]/35 hover:bg-[#104E78] hover:text-white"
                    >
                      {action.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Dashboard Content */}
        {!isHydrated ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : (
          <>
            {/* Existing 7 KPI Cards — unchanged */}
            <DashboardKpiGrid />

            {/* New Business Insights Charts */}
            <DashboardInsightsCharts />

            {/* Existing Service & Wash Status Charts */}
            <StatusBreakdownCharts />

            {/* Existing Recent Booking Tables */}
            <DashboardRecentTables />

            {/* Existing Activity & Notifications */}
            <DashboardActivityAndNotifications />
          </>
        )}
      </div>
    </PageTransition>
  );
}
