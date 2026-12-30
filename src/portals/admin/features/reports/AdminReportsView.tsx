"use client";

import React, { useMemo, useState } from "react";
import {
  Car,
  Cog,
  Download,
  Droplets,
  MessageSquare,
  Printer,
  RotateCcw,
  Wrench,
} from "lucide-react";
import { ServiceStatus, WashStatus } from "@shared/enums";
import {
  SERVICE_SPECIAL_STATUSES,
  SERVICE_STATUS_FLOW,
  WASH_STATUS_FLOW,
} from "@shared/constants/workflows";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Skeleton,
  useToast,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function AdminReportsView() {
  const {
    isHydrated,
    serviceRequests,
    washRequests,
    usedCars,
    spareParts,
    enquiries,
  } = useAppStore();
  const { showToast } = useToast();

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const { filteredServices, filteredWashes, filteredEnquiries } = useMemo(() => {
    const inDateRange = (iso: string) => {
      const t = new Date(iso).getTime();
      if (Number.isNaN(t)) return true;
      if (fromDate) {
        const f = new Date(`${fromDate}T00:00:00`).getTime();
        if (!Number.isNaN(f) && t < f) return false;
      }
      if (toDate) {
        const e = new Date(`${toDate}T23:59:59`).getTime();
        if (!Number.isNaN(e) && t > e) return false;
      }
      return true;
    };

    return {
      filteredServices: serviceRequests.filter((s) => inDateRange(s.createdAt)),
      filteredWashes: washRequests.filter((w) => inDateRange(w.createdAt)),
      filteredEnquiries: enquiries.filter((e) => inDateRange(e.createdAt)),
    };
  }, [serviceRequests, washRequests, enquiries, fromDate, toDate]);

  const allServiceStatuses: ServiceStatus[] = [
    ...SERVICE_STATUS_FLOW,
    ...SERVICE_SPECIAL_STATUSES,
  ];

  const handleExportCsv = () => {
    const rows: Array<Array<string | number>> = [
      ["RINI CAR CARE - Workshop Summary Report"],
      ["Date Filter From", fromDate || "All", "To", toDate || "All"],
      [],
      ["Metric", "Count"],
      ["Total Service Bookings", filteredServices.length],
      ["Total Wash Bookings", filteredWashes.length],
      ["Total Used Cars", usedCars.length],
      ["Total Spare Parts", spareParts.length],
      ["Total Enquiries", filteredEnquiries.length],
      [],
      ["Car Service Status Breakdown", "Count"],
      ...allServiceStatuses.map((status) => [
        status,
        filteredServices.filter((s) => s.status === status).length,
      ]),
      [],
      ["Car Wash Status Breakdown", "Count"],
      ...WASH_STATUS_FLOW.map((status) => [
        status,
        filteredWashes.filter((w) => w.status === status).length,
      ]),
    ];

    const csvContent = rows
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "rini-car-care-report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast({
      type: "success",
      title: "CSV Report Downloaded",
      description: "Downloaded rini-car-care-report.csv from current mock data.",
    });
  };

  const summaryCards = [
    {
      label: "Service Bookings",
      count: filteredServices.length,
      icon: Wrench,
      color: "bg-[#0E2E48] text-white",
    },
    {
      label: "Wash Bookings",
      count: filteredWashes.length,
      icon: Droplets,
      color: "bg-[#104E78] text-white",
    },
    {
      label: "Used Cars",
      count: usedCars.length,
      icon: Car,
      color: "bg-[#14405F] text-white",
    },
    {
      label: "Spare Parts",
      count: spareParts.length,
      icon: Cog,
      color: "bg-[#879EAF]/25 text-white",
    },
    {
      label: "Enquiries",
      count: filteredEnquiries.length,
      icon: MessageSquare,
      color: "bg-sky-50 text-white",
    },
  ];

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="navy" size="sm">
                Workshop Reports
              </Badge>
              <Badge variant="info" size="sm">
                Live Store Data
              </Badge>
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Reports &amp; Exports
            </h1>
            <p className="text-sm text-white mt-1">
              Summary counts and status distributions across services, washes,
              inventory, and enquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              leftIcon={<Printer className="h-3.5 w-3.5" />}
            >
              Print / PDF
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleExportCsv}
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              Export CSV
            </Button>
          </div>
        </div>

        {/* Date Filter */}
        <Card variant="default" padding="md" className="print:hidden">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
            <div className="sm:col-span-4">
              <Input
                label="From Date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="sm:col-span-4">
              <Input
                label="To Date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
            <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-2">
              {(fromDate || toDate) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFromDate("");
                    setToDate("");
                  }}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Clear Dates
                </Button>
              )}
            </div>
          </div>
        </Card>

        {!isHydrated ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : (
          <>
            {/* Summary KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {summaryCards.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.label} variant="default" padding="md">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center mb-3 ${item.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="font-mono text-2xl font-extrabold text-white">
                      {item.count}
                    </p>
                    <p className="text-xs font-semibold text-white mt-0.5">
                      {item.label}
                    </p>
                  </Card>
                );
              })}
            </div>

            {/* Status Breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card variant="metallic" padding="lg">
                <CardHeader>
                  <CardTitle className="text-lg text-white">
                    Service Status Breakdown
                  </CardTitle>
                  <CardDescription>
                    Filtered service bookings: {filteredServices.length}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {allServiceStatuses.map((status: ServiceStatus) => {
                    const count = filteredServices.filter(
                      (s) => s.status === status
                    ).length;
                    const pct =
                      filteredServices.length > 0
                        ? Math.round((count / filteredServices.length) * 100)
                        : 0;
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white">
                            {status}
                          </span>
                          <span className="font-mono text-white">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-white/[0.06] border border-white/12 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0E2E48] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              <Card variant="metallic" padding="lg">
                <CardHeader>
                  <CardTitle className="text-lg text-white">
                    Wash Status Breakdown
                  </CardTitle>
                  <CardDescription>
                    Filtered wash bookings: {filteredWashes.length}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3.5">
                  {WASH_STATUS_FLOW.map((status: WashStatus) => {
                    const count = filteredWashes.filter(
                      (w) => w.status === status
                    ).length;
                    const pct =
                      filteredWashes.length > 0
                        ? Math.round((count / filteredWashes.length) * 100)
                        : 0;
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-white">
                            {status}
                          </span>
                          <span className="font-mono text-white">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-white/[0.06] border border-white/12 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#104E78] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </PageTransition>
  );
}
