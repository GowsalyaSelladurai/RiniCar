
"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Car,
  CheckCircle2,
  Cog,
  Download,
  Droplets,
  IndianRupee,
  MessageSquare,
  Printer,
  RotateCcw,
  TrendingUp,
  Wrench,
  ChartNoAxesColumnIncreasing,
  PieChart as PieChartIcon,
  ChartLine,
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

type ChartPoint = {
  label: string;
  value: number;
  display?: string;
};

const CHART_COLORS = [
  "#2494D2",
  "#42B6A5",
  "#8B9BE8",
  "#E6A84A",
  "#D66D91",
  "#8B72D6",
  "#55A6C9",
  "#B5A15B",
  "#6FC18D",
  "#D47B58",
];

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-IN").format(value);

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const formatCompactCurrency = (value: number) => {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  }

  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }

  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(1)}k`;
  }

  return `₹${Math.round(value)}`;
};

const monthKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

function escapeCsvCell(value: string | number): string {
  const str = String(value);

  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/* -------------------------------------------------------
   1. VERTICAL BAR CHART
------------------------------------------------------- */

function BarChart({
  title,
  description,
  data,
  color = "#2494D2",
}: {
  title: string;
  description: string;
  data: ChartPoint[];
  color?: string;
}) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <Card variant="metallic" padding="lg">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg text-white">
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>

          <div className="h-10 w-10 rounded-xl bg-[#104E78]/70 border border-white/10 flex items-center justify-center">
            <ChartNoAxesColumnIncreasing className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-sm text-[#CBD8E3]">
            No data available for this period.
          </div>
        ) : (
          <>
            <div className="h-52 flex items-end gap-2 sm:gap-4 border-b border-white/15 pb-2">
              {data.map((item) => {
                const height =
                  item.value > 0
                    ? Math.max(5, (item.value / maxValue) * 100)
                    : 0;

                return (
                  <div
                    key={item.label}
                    className="flex-1 h-full min-w-0 flex flex-col justify-end items-center gap-2"
                    title={`${item.label}: ${formatNumber(item.value)}`}
                  >
                    <span className="text-[10px] text-[#CBD8E3] font-mono truncate max-w-full">
                      {item.value > 0 ? formatNumber(item.value) : ""}
                    </span>

                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        className="w-full max-w-12 rounded-t-lg transition-all duration-500 hover:brightness-125"
                        style={{
                          height: `${height}%`,
                          background: `linear-gradient(180deg, ${color}, #0E2E48)`,
                          boxShadow: `0 0 18px ${color}30`,
                        }}
                      />
                    </div>

                    <span className="text-[10px] sm:text-xs text-[#CBD8E3] truncate max-w-full">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-[10px] text-[#879EAF] mt-3">
              Monthly booking comparison.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   2. AREA / LINE CHART
------------------------------------------------------- */

function AreaLineChart({
  title,
  description,
  data,
}: {
  title: string;
  description: string;
  data: ChartPoint[];
}) {
  const width = 600;
  const height = 230;
  const left = 48;
  const right = 18;
  const top = 20;
  const bottom = 42;

  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const maxValue = Math.max(...data.map((item) => item.value), 1);

  const points = data.map((item, index) => {
    const x =
      data.length <= 1
        ? left + plotWidth / 2
        : left + (index / (data.length - 1)) * plotWidth;

    const y =
      top + plotHeight - (item.value / maxValue) * plotHeight;

    return { x, y, ...item };
  });

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${
          top + plotHeight
        } L ${points[0].x} ${top + plotHeight} Z`
      : "";

  return (
    <Card variant="metallic" padding="lg">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg text-white">
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>

          <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-400/20 flex items-center justify-center">
            <ChartLine className="h-5 w-5 text-emerald-400" />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="h-52 flex items-center justify-center text-sm text-[#CBD8E3]">
            No data available for this period.
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-3">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-xs text-[#CBD8E3]">
                Current recorded billing
              </span>
            </div>

            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label={title}
              >
                <defs>
                  <linearGradient
                    id="rini-revenue-area"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#42B6A5"
                      stopOpacity="0.4"
                    />
                    <stop
                      offset="100%"
                      stopColor="#42B6A5"
                      stopOpacity="0.01"
                    />
                  </linearGradient>
                </defs>

                {[0, 1, 2, 3].map((step) => {
                  const y = top + (plotHeight / 3) * step;
                  const value = maxValue * (1 - step / 3);

                  return (
                    <g key={step}>
                      <line
                        x1={left}
                        y1={y}
                        x2={width - right}
                        y2={y}
                        stroke="rgba(255,255,255,0.10)"
                        strokeDasharray="4 5"
                      />

                      <text
                        x={left - 8}
                        y={y + 4}
                        textAnchor="end"
                        fill="#879EAF"
                        fontSize="10"
                      >
                        {formatCompactCurrency(value)}
                      </text>
                    </g>
                  );
                })}

                {points.length > 0 && (
                  <>
                    <path
                      d={areaPath}
                      fill="url(#rini-revenue-area)"
                    />

                    <path
                      d={linePath}
                      fill="none"
                      stroke="#42B6A5"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {points.map((point) => (
                      <g key={point.label}>
                        <circle
                          cx={point.x}
                          cy={point.y}
                          r="5"
                          fill="#42B6A5"
                          stroke="#0B1118"
                          strokeWidth="2"
                        />

                        <title>
                          {point.label}: {formatCurrency(point.value)}
                        </title>

                        <text
                          x={point.x}
                          y={height - 12}
                          textAnchor="middle"
                          fill="#CBD8E3"
                          fontSize="10"
                        >
                          {point.label}
                        </text>
                      </g>
                    ))}
                  </>
                )}
              </svg>
            </div>

            <p className="text-[10px] text-[#879EAF] mt-2">
              Hover over the graph points to view exact billing values.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   3. DONUT / PIE CHART
------------------------------------------------------- */

function DistributionChart({
  title,
  description,
  data,
  centerLabel,
  type = "donut",
}: {
  title: string;
  description: string;
  data: ChartPoint[];
  centerLabel?: string;
  type?: "donut" | "pie";
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  const gradientParts = data
    .filter((item) => item.value > 0)
    .reduce<{ parts: string[]; currentAngle: number }>((acc, item) => {
      const percentage = total ? (item.value / total) * 100 : 0;
      const endAngle = acc.currentAngle + percentage;

      return {
        parts: [
          ...acc.parts,
          `${CHART_COLORS[data.indexOf(item) % CHART_COLORS.length]} ${acc.currentAngle}% ${endAngle}%`,
        ],
        currentAngle: endAngle,
      };
    }, { parts: [], currentAngle: 0 }).parts;

  const gradient =
    gradientParts.length > 0
      ? `conic-gradient(${gradientParts.join(", ")})`
      : "conic-gradient(#334155 0% 100%)";

  return (
    <Card variant="metallic" padding="lg">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg text-white">
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>

          <div className="h-10 w-10 rounded-xl bg-[#104E78]/70 border border-white/10 flex items-center justify-center">
            <PieChartIcon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {data.length === 0 || total === 0 ? (
          <div className="h-52 flex items-center justify-center text-sm text-[#CBD8E3]">
            No data available.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <div className="flex justify-center">
              <div
                className="relative h-48 w-48 rounded-full flex items-center justify-center transition-transform duration-500 hover:scale-105"
                style={{
                  background: gradient,
                  boxShadow: "0 0 35px rgba(36,148,210,0.12)",
                }}
                role="img"
                aria-label={title}
              >
                {type === "donut" && (
                  <div className="absolute inset-[27%] rounded-full bg-[#101923] border border-white/10 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold text-white">
                      {formatNumber(total)}
                    </span>
                    <span className="text-[10px] text-[#879EAF]">
                      {centerLabel || "Total"}
                    </span>
                  </div>
                )}

                {type === "pie" && (
                  <div className="absolute inset-0 rounded-full border border-white/10" />
                )}
              </div>
            </div>

            <div className="space-y-3">
              {data.map((item, index) => {
                const percentage = (item.value / total) * 100;
                const color = CHART_COLORS[index % CHART_COLORS.length];

                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-sm shrink-0"
                          style={{ background: color }}
                        />
                        <span className="text-white truncate">
                          {item.label}
                        </span>
                      </div>

                      <span className="text-[#CBD8E3] font-mono shrink-0">
                        {item.value}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${percentage}%`,
                            background: color,
                          }}
                        />
                      </div>

                      <span className="text-[10px] text-[#879EAF] w-10 text-right">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   4. HORIZONTAL RANKING CHART
------------------------------------------------------- */

function HorizontalBars({
  title,
  description,
  data,
  color = "#2494D2",
}: {
  title: string;
  description: string;
  data: ChartPoint[];
  color?: string;
}) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <Card variant="metallic" padding="lg">
      <CardHeader>
        <CardTitle className="text-lg text-white">
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {data.length === 0 ? (
          <p className="text-sm text-[#CBD8E3] py-6 text-center">
            No data available.
          </p>
        ) : (
          data.map((item, index) => {
            const percentage = (item.value / maxValue) * 100;

            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="font-medium text-white truncate">
                    <span className="text-[#879EAF] mr-2">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </span>

                  <span className="font-mono text-[#CBD8E3] shrink-0">
                    {formatNumber(item.value)}
                  </span>
                </div>

                <div className="h-3 rounded-full bg-white/[0.07] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${percentage}%`,
                      background: `linear-gradient(90deg, ${color}, #65B8E8)`,
                      boxShadow: `0 0 12px ${color}35`,
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   5. STACKED STATUS CHART
------------------------------------------------------- */

function StackedStatusChart({
  title,
  description,
  data,
}: {
  title: string;
  description: string;
  data: ChartPoint[];
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card variant="metallic" padding="lg">
      <CardHeader>
        <CardTitle className="text-lg text-white">
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent>
        {total === 0 ? (
          <div className="h-36 flex items-center justify-center text-sm text-[#CBD8E3]">
            No bookings available.
          </div>
        ) : (
          <>
            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-3xl font-extrabold text-white">
                  {formatNumber(total)}
                </p>
                <p className="text-xs text-[#879EAF]">
                  Total bookings
                </p>
              </div>

              <span className="text-xs text-[#CBD8E3]">
                Status distribution
              </span>
            </div>

            <div className="h-7 flex overflow-hidden rounded-xl bg-white/10 border border-white/10">
              {data.map((item, index) => {
                const percentage = (item.value / total) * 100;

                if (item.value === 0) return null;

                return (
                  <div
                    key={item.label}
                    title={`${item.label}: ${item.value} (${percentage.toFixed(1)}%)`}
                    style={{
                      width: `${percentage}%`,
                      background:
                        CHART_COLORS[index % CHART_COLORS.length],
                    }}
                    className="h-full transition-all duration-700 hover:brightness-125"
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 mt-6">
              {data.map((item, index) => {
                const percentage = total
                  ? (item.value / total) * 100
                  : 0;

                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-3 w-3 rounded-sm shrink-0"
                        style={{
                          background:
                            CHART_COLORS[index % CHART_COLORS.length],
                        }}
                      />

                      <span className="text-xs text-[#CBD8E3] truncate">
                        {item.label}
                      </span>
                    </div>

                    <span className="text-xs font-mono text-white shrink-0">
                      {item.value}
                      <span className="text-[#879EAF] ml-1">
                        ({percentage.toFixed(0)}%)
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------
   MAIN REPORTS PAGE
------------------------------------------------------- */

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

  /* DATE FILTERING */

  const {
    filteredServices,
    filteredWashes,
    filteredEnquiries,
  } = useMemo(() => {
    const inDateRange = (iso: string) => {
      const timestamp = new Date(iso).getTime();

      if (Number.isNaN(timestamp)) return false;

      if (fromDate) {
        const start = new Date(`${fromDate}T00:00:00`).getTime();

        if (!Number.isNaN(start) && timestamp < start) {
          return false;
        }
      }

      if (toDate) {
        const end = new Date(`${toDate}T23:59:59.999`).getTime();

        if (!Number.isNaN(end) && timestamp > end) {
          return false;
        }
      }

      return true;
    };

    return {
      filteredServices: serviceRequests.filter((item) =>
        inDateRange(item.createdAt)
      ),

      filteredWashes: washRequests.filter((item) =>
        inDateRange(item.createdAt)
      ),

      filteredEnquiries: enquiries.filter((item) =>
        inDateRange(item.createdAt)
      ),
    };
  }, [
    serviceRequests,
    washRequests,
    enquiries,
    fromDate,
    toDate,
  ]);

  /* BOOKING TOTALS */

  const allServiceStatuses: ServiceStatus[] = [
    ...SERVICE_STATUS_FLOW,
    ...SERVICE_SPECIAL_STATUSES,
  ];

  const serviceBilled = filteredServices.reduce(
    (total, item) => total + (item.billing?.grandTotal ?? 0),
    0
  );

  const washBilled = filteredWashes.reduce(
    (total, item) => total + (item.billing?.grandTotal ?? 0),
    0
  );

  const totalBilled = serviceBilled + washBilled;

  const totalBookings =
    filteredServices.length + filteredWashes.length;

  const completedServices = filteredServices.filter(
    (item) =>
      item.status === ServiceStatus.COMPLETED ||
      item.status === ServiceStatus.DELIVERED
  ).length;

  const completedWashes = filteredWashes.filter(
    (item) =>
      item.status === WashStatus.COMPLETED ||
      item.status === WashStatus.DELIVERED
  ).length;

  const completedBookings =
    completedServices + completedWashes;

  const cancelledBookings = filteredServices.filter(
    (item) => item.status === ServiceStatus.CANCELLED
  ).length;

  const activeBookings =
    totalBookings - completedBookings - cancelledBookings;

  /* MONTHLY ANALYTICS */

  const monthlyData = useMemo(() => {
    const records = [
      ...filteredServices,
      ...filteredWashes,
    ];

    const validDates = records
      .map((item) => new Date(item.createdAt))
      .filter((date) => !Number.isNaN(date.getTime()));

    const latestDate = toDate
      ? new Date(`${toDate}T12:00:00`)
      : validDates.length
        ? new Date(
            Math.max(...validDates.map((date) => date.getTime()))
          )
        : new Date();

    const startDate = fromDate
      ? new Date(`${fromDate}T00:00:00`)
      : new Date(
          latestDate.getFullYear(),
          latestDate.getMonth() - 5,
          1
        );

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(latestDate.getTime()) ||
      startDate > latestDate
    ) {
      return [];
    }

    const totalMonths =
      (latestDate.getFullYear() - startDate.getFullYear()) * 12 +
      latestDate.getMonth() -
      startDate.getMonth() +
      1;

    const monthCount = Math.min(Math.max(totalMonths, 1), 12);

    const firstMonth = new Date(
      latestDate.getFullYear(),
      latestDate.getMonth() - monthCount + 1,
      1
    );

    return Array.from({ length: monthCount }, (_, index) => {
      const date = new Date(
        firstMonth.getFullYear(),
        firstMonth.getMonth() + index,
        1
      );

      const key = monthKey(date);

      const services = filteredServices.filter(
        (item) => monthKey(new Date(item.createdAt)) === key
      );

      const washes = filteredWashes.filter(
        (item) => monthKey(new Date(item.createdAt)) === key
      );

      const serviceRevenue = services.reduce(
        (sum, item) => sum + (item.billing?.grandTotal ?? 0),
        0
      );

      const washRevenue = washes.reduce(
        (sum, item) => sum + (item.billing?.grandTotal ?? 0),
        0
      );

      return {
        label: date.toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
        }),
        bookings: services.length + washes.length,
        revenue: serviceRevenue + washRevenue,
      };
    });
  }, [filteredServices, filteredWashes, fromDate, toDate]);

  /* SERVICE TYPE DISTRIBUTION */

  const serviceTypeData = useMemo(() => {
    const counts = new Map<string, number>();

    filteredServices.forEach((item) => {
      item.servicesRequired.forEach((service) => {
        counts.set(service, (counts.get(service) ?? 0) + 1);
      });
    });

    return Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredServices]);

  /* WASH PACKAGE DISTRIBUTION */

  const washPackageData = useMemo(() => {
    const counts = new Map<string, number>();

    filteredWashes.forEach((item) => {
      const packageName = item.washPackage;

      counts.set(
        packageName,
        (counts.get(packageName) ?? 0) + 1
      );
    });

    return Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredWashes]);

  /* VEHICLE BRAND ANALYTICS */

  const brandData = useMemo(() => {
    const counts = new Map<string, number>();

    [...filteredServices, ...filteredWashes].forEach((item) => {
      const brand = item.vehicleBrand?.trim() || "Not specified";

      counts.set(brand, (counts.get(brand) ?? 0) + 1);
    });

    return Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [filteredServices, filteredWashes]);

  /* STATUS DATA */

  const statusData = allServiceStatuses.map((status) => ({
    label: status,
    value: filteredServices.filter(
      (item) => item.status === status
    ).length,
  }));

  const washStatusData = WASH_STATUS_FLOW.map((status) => ({
    label: status,
    value: filteredWashes.filter(
      (item) => item.status === status
    ).length,
  }));

  /* KPI CARDS */

  const summaryCards = [
    {
      label: "Total Bookings",
      value: totalBookings,
      icon: Activity,
      color: "bg-[#0E2E48]",
      description: "Service + wash bookings",
    },
    {
      label: "Current Billed Value",
      value: formatCurrency(totalBilled),
      icon: IndianRupee,
      color: "bg-[#104E78]",
      description: "Recorded billing totals",
    },
    {
      label: "Completed",
      value: completedBookings,
      icon: CheckCircle2,
      color: "bg-emerald-700",
      description: "Completed + delivered",
    },
    {
      label: "Active Bookings",
      value: activeBookings,
      icon: TrendingUp,
      color: "bg-indigo-700",
      description: "Currently not completed",
    },
    {
      label: "Cancelled",
      value: cancelledBookings,
      icon: RotateCcw,
      color: "bg-rose-800",
      description: "Service cancellations",
    },
  ];

  /* CSV EXPORT */

  const handleExportCsv = () => {
    const rows: Array<Array<string | number>> = [
      ["RINI CAR CARE - Workshop Analytics Report"],
      ["From", fromDate || "All dates", "To", toDate || "All dates"],
      [],
      ["BUSINESS SUMMARY", "VALUE"],
      ["Total Bookings", totalBookings],
      ["Service Bookings", filteredServices.length],
      ["Wash Bookings", filteredWashes.length],
      ["Current Service Billing", serviceBilled],
      ["Current Wash Billing", washBilled],
      ["Total Current Billed Value", totalBilled],
      ["Completed Bookings", completedBookings],
      ["Active Bookings", activeBookings],
      ["Cancelled Service Bookings", cancelledBookings],
      ["Used Cars", usedCars.length],
      ["Spare Parts", spareParts.length],
      ["Enquiries", filteredEnquiries.length],
      [],
      ["MONTHLY PERFORMANCE", "Bookings", "Current Billed Value"],
      ...monthlyData.map((item) => [
        item.label,
        item.bookings,
        item.revenue,
      ]),
      [],
      ["SERVICE STATUS", "COUNT"],
      ...statusData.map((item) => [item.label, item.value]),
      [],
      ["WASH STATUS", "COUNT"],
      ...washStatusData.map((item) => [item.label, item.value]),
      [],
      ["SERVICE TYPES", "BOOKINGS"],
      ...serviceTypeData.map((item) => [item.label, item.value]),
      [],
      ["WASH PACKAGES", "BOOKINGS"],
      ...washPackageData.map((item) => [item.label, item.value]),
      [],
      ["VEHICLE BRANDS", "BOOKINGS"],
      ...brandData.map((item) => [item.label, item.value]),
    ];

    const csvContent = rows
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\n");

    const blob = new Blob(
      ["\uFEFF", csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "rini-car-care-analytics-report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast({
      type: "success",
      title: "Report Exported",
      description: "Your current analytics report has been downloaded.",
    });
  };

  const clearDates = () => {
    setFromDate("");
    setToDate("");
  };

  /* PAGE UI */

  return (
    <PageTransition>
      <div className="space-y-6">

        {/* HEADER */}

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="navy" size="sm">
                Workshop Intelligence
              </Badge>

              <Badge variant="info" size="sm">
                Live Store Data
              </Badge>
            </div>

            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Business Reports
            </h1>

            <p className="text-sm text-[#CBD8E3] mt-1">
              Understand workshop performance, bookings, billing and customer activity.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              leftIcon={<Printer className="h-4 w-4" />}
            >
              Print / PDF
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleExportCsv}
              leftIcon={<Download className="h-4 w-4" />}
            >
              Export CSV
            </Button>
          </div>
        </div>

        {/* DATE FILTER */}

        <Card variant="default" padding="md" className="print:hidden">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays className="h-4 w-4 text-[#65B8E8]" />

            <h2 className="text-sm font-bold text-white">
              Report Period
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <Input
                label="From Date"
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(event) => setFromDate(event.target.value)}
              />
            </div>

            <div className="sm:col-span-4">
              <Input
                label="To Date"
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) => setToDate(event.target.value)}
              />
            </div>

            <div className="sm:col-span-4 flex justify-end">
              {(fromDate || toDate) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearDates}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          <p className="text-[11px] text-[#879EAF] mt-3">
            Booking date is used for filtering. Inventory totals show current store counts.
          </p>
        </Card>

        {!isHydrated ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-32 w-full" />
            ))}
          </div>
        ) : (
          <>
            {/* KPI CARDS */}

            <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 sm:gap-4">
              {summaryCards.map((item) => {
                const Icon = item.icon;

                return (
                  <Card
                    key={item.label}
                    variant="default"
                    padding="md"
                    className="relative overflow-hidden group"
                  >
                    <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#104E78]/20 blur-2xl group-hover:bg-[#2494D2]/20 transition-colors" />

                    <div className="relative">
                      <div className={`h-10 w-10 rounded-xl ${item.color} flex items-center justify-center mb-4 shadow-lg`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>

                      <p className="font-mono text-xl sm:text-2xl font-extrabold text-white break-words">
                        {item.value}
                      </p>

                      <p className="text-xs font-bold text-white mt-1">
                        {item.label}
                      </p>

                      <p className="text-[10px] text-[#879EAF] mt-1">
                        {item.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* MONTHLY CHARTS */}

            <div>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white">
                  Monthly Performance
                </h2>

                <p className="text-xs text-[#879EAF] mt-1">
                  Compare booking activity and current recorded billing.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <BarChart
                  title="Monthly Booking Activity"
                  description="Service and wash bookings by booking month"
                  data={monthlyData.map((item) => ({
                    label: item.label,
                    value: item.bookings,
                  }))}
                  color="#2494D2"
                />

                <AreaLineChart
                  title="Monthly Billed Value"
                  description="Current recorded billing amounts by booking month"
                  data={monthlyData.map((item) => ({
                    label: item.label,
                    value: item.revenue,
                  }))}
                />
              </div>
            </div>

            {/* SERVICE AND WASH DISTRIBUTION */}

            <div>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white">
                  Service & Wash Insights
                </h2>

                <p className="text-xs text-[#879EAF] mt-1">
                  Understand which services and wash packages customers choose.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <DistributionChart
                  title="Service Type Distribution"
                  description="Share of requested service types"
                  data={serviceTypeData}
                  centerLabel="Services"
                  type="donut"
                />

                <DistributionChart
                  title="Wash Package Distribution"
                  description="Share of selected wash packages"
                  data={washPackageData}
                  type="pie"
                />
              </div>
            </div>

            {/* VEHICLE BRAND ANALYTICS */}

            <div>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white">
                  Vehicle Analytics
                </h2>

                <p className="text-xs text-[#879EAF] mt-1">
                  Discover the most frequently booked vehicle brands.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <HorizontalBars
                  title="Vehicle Brand Rankings"
                  description="Top vehicle brands by service and wash bookings"
                  data={brandData}
                  color="#8B9BE8"
                />

                <Card variant="metallic" padding="lg">
                  <CardHeader>
                    <CardTitle className="text-lg text-white">
                      Booking Overview
                    </CardTitle>

                    <CardDescription>
                      Current status of filtered workshop bookings
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-5">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-[#CBD8E3]">
                          Completed / Delivered
                        </span>

                        <span className="text-sm font-bold text-emerald-400">
                          {completedBookings}
                        </span>
                      </div>

                      <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{
                            width: `${
                              totalBookings
                                ? (completedBookings / totalBookings) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-[#CBD8E3]">
                          Active Bookings
                        </span>

                        <span className="text-sm font-bold text-sky-400">
                          {activeBookings}
                        </span>
                      </div>

                      <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-sky-500 rounded-full"
                          style={{
                            width: `${
                              totalBookings
                                ? (activeBookings / totalBookings) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-[#CBD8E3]">
                          Cancelled Service Bookings
                        </span>

                        <span className="text-sm font-bold text-rose-400">
                          {cancelledBookings}
                        </span>
                      </div>

                      <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded-full"
                          style={{
                            width: `${
                              totalBookings
                                ? (cancelledBookings / totalBookings) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                        <Wrench className="h-4 w-4 text-sky-400 mb-2" />

                        <p className="text-xl font-bold text-white">
                          {filteredServices.length}
                        </p>

                        <p className="text-[10px] text-[#CBD8E3]">
                          Service Bookings
                        </p>
                      </div>

                      <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                        <Droplets className="h-4 w-4 text-cyan-400 mb-2" />

                        <p className="text-xl font-bold text-white">
                          {filteredWashes.length}
                        </p>

                        <p className="text-[10px] text-[#CBD8E3]">
                          Wash Bookings
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* STATUS CHARTS */}

            <div>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white">
                  Booking Status Analytics
                </h2>

                <p className="text-xs text-[#879EAF] mt-1">
                  View how service and wash bookings are distributed across workflow stages.
                </p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <StackedStatusChart
                  title="Service Booking Status"
                  description={`${filteredServices.length} service bookings by status`}
                  data={statusData}
                />

                <StackedStatusChart
                  title="Wash Booking Status"
                  description={`${filteredWashes.length} wash bookings by status`}
                  data={washStatusData}
                />
              </div>
            </div>

            {/* OTHER STORE METRICS */}

            <Card variant="default" padding="lg">
              <CardHeader>
                <CardTitle className="text-lg text-white">
                  Other Business Activity
                </CardTitle>

                <CardDescription>
                  Current inventory and filtered enquiry counts
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    {
                      label: "Used Cars",
                      value: usedCars.length,
                      icon: Car,
                    },
                    {
                      label: "Spare Parts",
                      value: spareParts.length,
                      icon: Cog,
                    },
                    {
                      label: "Enquiries",
                      value: filteredEnquiries.length,
                      icon: MessageSquare,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Icon className="h-5 w-5 text-[#65B8E8]" />
                          <ArrowUpRight className="h-4 w-4 text-[#879EAF]" />
                        </div>

                        <p className="text-2xl font-extrabold text-white mt-3">
                          {formatNumber(item.value)}
                        </p>

                        <p className="text-xs text-[#CBD8E3] mt-1">
                          {item.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* REPORT FOOTER */}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10 pt-4">
              <p className="text-[11px] text-[#879EAF]">
                RINI CAR CARE · Workshop Analytics
              </p>

              <p className="text-[11px] text-[#879EAF]">
                {totalBookings} bookings · {formatCurrency(totalBilled)} current billed value
              </p>
            </div>
          </>
        )}
      </div>
    </PageTransition>
  );
}
