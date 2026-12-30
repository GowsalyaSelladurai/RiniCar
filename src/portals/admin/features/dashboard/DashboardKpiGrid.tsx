"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Car,
  Clock,
  Cog,
  Droplets,
  MessageSquare,
  Waves,
  Wrench,
} from "lucide-react";
import {
  CarAvailability,
  PartAvailability,
  ServiceStatus,
  WashStatus,
} from "@shared/enums";
import { useAppStore } from "@shared/context/AppStoreContext";
import { Card } from "@shared/components/ui";
import {
  AnimatedCounter,
  HoverLift,
  StaggerContainer,
  StaggerItem,
} from "@shared/components/motion/MotionPrimitives";

export function DashboardKpiGrid() {
  const { serviceRequests, washRequests, enquiries, usedCars, spareParts } =
    useAppStore();

  const pendingServicesCount = serviceRequests.filter(
    (s) =>
      s.status !== ServiceStatus.COMPLETED &&
      s.status !== ServiceStatus.CANCELLED
  ).length;

  const activeWashesCount = washRequests.filter(
    (w) =>
      w.status !== WashStatus.COMPLETED && w.status !== WashStatus.DELIVERED
  ).length;

  const availableCarsCount = usedCars.filter(
    (c) => c.availability === CarAvailability.AVAILABLE
  ).length;

  const availablePartsCount = spareParts.filter(
    (p) => p.availability !== PartAvailability.OUT_OF_STOCK && p.quantity > 0
  ).length;

  const kpis = [
    {
      label: "Total Service Bookings",
      value: serviceRequests.length,
      description: "All registered CS- requests",
      href: "/admin/services",
      icon: Wrench,
      accentBg: "bg-[#0E2E48] text-white",
    },
    {
      label: "Total Wash Bookings",
      value: washRequests.length,
      description: "All registered CW- requests",
      href: "/admin/washes",
      icon: Droplets,
      accentBg: "bg-[#104E78] text-white",
    },
    {
      label: "Pending Services",
      value: pendingServicesCount,
      description: "Awaiting completion",
      href: "/admin/services",
      icon: Clock,
      accentBg: "bg-amber-500/15 text-amber-700 border border-amber-400/30",
    },
    {
      label: "Active Washes",
      value: activeWashesCount,
      description: "In queue or wash bay",
      href: "/admin/washes",
      icon: Waves,
      accentBg: "bg-sky-50 text-white border border-sky-200",
    },
    {
      label: "Total Enquiries",
      value: enquiries.length,
      description: "Cars, parts & general",
      href: "/admin/enquiries",
      icon: MessageSquare,
      accentBg: "bg-[#14405F] text-white",
    },
    {
      label: "Available Used Cars",
      value: availableCarsCount,
      description: "Ready for customer viewing",
      href: "/admin/cars",
      icon: Car,
      accentBg: "bg-emerald-500/15 text-emerald-700 border border-emerald-400/30",
    },
    {
      label: "Available Spare Parts",
      value: availablePartsCount,
      description: "In stock or low stock",
      href: "/admin/parts",
      icon: Cog,
      accentBg: "bg-[#879EAF]/20 text-white border border-[#879EAF]/40",
    },
  ];

  return (
    <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <StaggerItem key={kpi.label}>
            <HoverLift lift={-3} className="h-full">
              <Link href={kpi.href} className="block h-full group">
                <Card
                  variant="default"
                  padding="md"
                  className="h-full flex flex-col justify-between hover:border-[#879EAF] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.accentBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-white group-hover:text-white transition-colors" />
                  </div>

                  <div className="mt-4">
                    <p className="font-mono text-2xl sm:text-3xl font-extrabold text-white">
                      <AnimatedCounter value={kpi.value} duration={0.7} />
                    </p>
                    <p className="text-sm font-bold text-white mt-1">
                      {kpi.label}
                    </p>
                    <p className="text-xs text-white mt-0.5">
                      {kpi.description}
                    </p>
                  </div>
                </Card>
              </Link>
            </HoverLift>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
