
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CalendarDays,
  Gauge,
  Layers3,
  Radar,
  TrendingUp,
  Wrench,
  Droplets,
  ArrowUpRight,
  BarChart3,
} from "lucide-react";

import {
  ServiceStatus,
  WashStatus,
  ServiceTypeOption,
  WashPackage,
} from "@shared/enums";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shared/components/ui";

import { useAppStore } from "@shared/context/AppStoreContext";

type DateRange = "today" | "7days" | "30days" | "90days" | "all";

type Booking = {
  createdAt: string;
};

const COLORS = [
  "#38BDF8",
  "#818CF8",
  "#34D399",
  "#FBBF24",
  "#F472B6",
  "#A78BFA",
  "#FB923C",
];

const DATE_FILTERS: { label: string; value: DateRange }[] = [
  { label: "Today", value: "today" },
  { label: "7 Days", value: "7days" },
  { label: "30 Days", value: "30days" },
  { label: "90 Days", value: "90days" },
  { label: "All Time", value: "all" },
];

function getDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

function isWithinRange(
  createdAt: string,
  range: DateRange,
  now: Date
) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) return false;

  if (range === "all") return true;

  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  if (range === "today") {
    return date >= today && date <= now;
  }

  const days =
    range === "7days" ? 7 : range === "30days" ? 30 : 90;

  const start = new Date(today);
  start.setDate(start.getDate() - (days - 1));

  return date >= start && date <= now;
}

function ChartPanel({
  title,
  description,
  icon: Icon,
  href,
  children,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="group block h-full">
      <Card
        variant="metallic"
        padding="lg"
        className="h-full transition-all duration-300 hover:border-sky-400/50 hover:shadow-lg hover:shadow-sky-950/20"
      >
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-[#104E78]/30 p-2">
                <Icon className="h-5 w-5 text-sky-300" />
              </div>
              <CardTitle className="text-base text-white">
                {title}
              </CardTitle>
            </div>

            <ArrowUpRight className="h-4 w-4 text-slate-500 transition-colors group-hover:text-sky-300" />
          </div>

          <CardDescription>{description}</CardDescription>
        </CardHeader>

        <CardContent>{children}</CardContent>
      </Card>
    </Link>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-4 text-center">
      <BarChart3 className="mb-2 h-7 w-7 text-slate-500" />
      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
}

function RadarChart({
  values,
  labels,
}: {
  values: number[];
  labels: string[];
}) {
  const max = Math.max(...values, 1);
  const center = 120;
  const radius = 76;

  const getPoint = (index: number, value: number) => {
    const angle =
      (Math.PI * 2 * index) / values.length - Math.PI / 2;
    const distance = (value / max) * radius;

    return {
      x: center + Math.cos(angle) * distance,
      y: center + Math.sin(angle) * distance,
    };
  };

  const points = values
    .map((value, index) => {
      const point = getPoint(index, value);
      return `${point.x},${point.y}`;
    })
    .join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 240 240"
        className="w-full max-w-[300px] overflow-visible"
      >
        {[0.25, 0.5, 0.75, 1].map((scale) => (
          <polygon
            key={scale}
            points={values
              .map((_, index) => {
                const point = getPoint(index, max * scale);
                return `${point.x},${point.y}`;
              })
              .join(" ")}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="1"
          />
        ))}

        {values.map((_, index) => {
          const point = getPoint(index, max);

          return (
            <line
              key={index}
              x1={center}
              y1={center}
              x2={point.x}
              y2={point.y}
              stroke="rgba(148,163,184,0.25)"
            />
          );
        })}

        <polygon
          points={points}
          fill="rgba(56,189,248,0.2)"
          stroke="#38BDF8"
          strokeWidth="2"
          className="transition-all duration-500"
        />

        {values.map((value, index) => {
          const point = getPoint(index, value);
          const labelPoint = getPoint(index, max * 1.28);

          return (
            <g key={index}>
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#38BDF8"
              >
                <title>{`${labels[index]}: ${value}`}</title>
              </circle>

              <text
                x={labelPoint.x}
                y={labelPoint.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#CBD5E1"
                fontSize="9"
              >
                {labels[index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function GaugeChart({
  percentage,
}: {
  percentage: number;
}) {
  const safePercentage = Math.max(
    0,
    Math.min(100, percentage)
  );

  return (
    <div className="flex flex-col items-center py-4">
      <div
        className="relative flex h-40 w-40 items-center justify-center rounded-full transition-all duration-700"
        style={{
          background: `conic-gradient(#38BDF8 ${safePercentage}%, rgba(255,255,255,0.08) ${safePercentage}% 100%)`,
        }}
      >
        <div className="absolute inset-[12px] flex flex-col items-center justify-center rounded-full bg-[#101C29]">
          <span className="text-3xl font-extrabold text-white">
            {safePercentage}%
          </span>
          <span className="text-xs text-slate-400">
            Completion
          </span>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-slate-300">
        Completed or delivered bookings
      </p>
    </div>
  );
}

function CalendarHeatmap({
  counts,
}: {
  counts: { date: string; count: number }[];
}) {
  const max = Math.max(
    ...counts.map((item) => item.count),
    1
  );

  const firstDate = counts.length
    ? new Date(`${counts[0].date}T00:00:00`)
    : new Date();

  const emptyCells = firstDate.getDay();

  return (
    <div>
      <div className="grid grid-cols-7 gap-2">
        {["S", "M", "T", "W", "T", "F", "S"].map(
          (day, index) => (
            <div
              key={`${day}-${index}`}
              className="text-center text-xs text-slate-500"
            >
              {day}
            </div>
          )
        )}

        {Array.from({ length: emptyCells }).map((_, index) => (
          <div key={`empty-${index}`} />
        ))}

        {counts.map((item) => {
          const intensity = item.count / max;

          return (
            <div
              key={item.date}
              title={`${item.date}: ${item.count} bookings`}
              className="aspect-square rounded-md border border-white/5 transition-transform duration-200 hover:scale-110"
              style={{
                backgroundColor:
                  item.count === 0
                    ? "rgba(255,255,255,0.04)"
                    : `rgba(56,189,248,${0.15 + intensity * 0.8})`,
              }}
            />
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
        <span>Less activity</span>

        <div className="flex gap-1">
          {[0.15, 0.35, 0.55, 0.75, 0.95].map(
            (opacity) => (
              <div
                key={opacity}
                className="h-3 w-3 rounded-sm"
                style={{
                  backgroundColor: `rgba(56,189,248,${opacity})`,
                }}
              />
            )
          )}
        </div>

        <span>More activity</span>
      </div>
    </div>
  );
}

function Treemap({
  items,
}: {
  items: { label: string; count: number }[];
}) {
  const total = items.reduce(
    (sum, item) => sum + item.count,
    0
  );

  if (!total) {
    return (
      <EmptyState message="No category booking data available for this period." />
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items
        .filter((item) => item.count > 0)
        .sort((a, b) => b.count - a.count)
        .map((item, index) => {
          const percentage = (item.count / total) * 100;

          return (
            <div
              key={item.label}
              title={`${item.label}: ${item.count} bookings (${Math.round(
                percentage
              )}%)`}
              className="flex min-h-20 flex-col justify-between rounded-xl border border-white/10 p-3 transition-all duration-300 hover:brightness-125"
              style={{
                flexBasis: `${Math.max(percentage, 18)}%`,
                flexGrow: item.count,
                backgroundColor: `${COLORS[index % COLORS.length]}22`,
              }}
            >
              <span className="text-xs text-slate-300">
                {item.label}
              </span>

              <span className="text-xl font-bold text-white">
                {item.count}
              </span>

              <span className="text-xs text-slate-400">
                {Math.round(percentage)}%
              </span>
            </div>
          );
        })}
    </div>
  );
}

function WorkflowFunnel({
  items,
}: {
  items: {
    label: string;
    count: number;
    color: string;
  }[];
}) {
  const max = Math.max(
    ...items.map((item) => item.count),
    1
  );

  if (!items.some((item) => item.count > 0)) {
    return (
      <EmptyState message="No workflow records available for this period." />
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.label} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">
              {item.label}
            </span>

            <span className="font-mono font-bold text-white">
              {item.count}
            </span>
          </div>

          <div
            className="h-3 overflow-hidden rounded-full bg-white/5"
            title={`${item.label}: ${item.count}`}
          >
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${(item.count / max) * 100}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}

      <p className="text-xs text-slate-500">
        Current booking counts by status, not historical conversion rates.
      </p>
    </div>
  );
}

export function DashboardInsightsCharts() {
  const {
    serviceRequests,
    washRequests,
    enquiries,
    usedCars,
    spareParts,
  } = useAppStore();

  const [dateRange, setDateRange] =
    useState<DateRange>("30days");

  const now = new Date();

  const filteredData = useMemo(() => {
    const filteredServices = serviceRequests.filter((item) =>
      isWithinRange(item.createdAt, dateRange, now)
    );

    const filteredWashes = washRequests.filter((item) =>
      isWithinRange(item.createdAt, dateRange, now)
    );

    return {
      services: filteredServices,
      washes: filteredWashes,
    };
  }, [serviceRequests, washRequests, dateRange]);

  const services = filteredData.services;
  const washes = filteredData.washes;

  const totalBookings = services.length + washes.length;

  const completedServices = services.filter(
    (item) =>
      item.status === ServiceStatus.COMPLETED ||
      item.status === ServiceStatus.DELIVERED
  ).length;

  const completedWashes = washes.filter(
    (item) =>
      item.status === WashStatus.COMPLETED ||
      item.status === WashStatus.DELIVERED
  ).length;

  const completedBookings =
    completedServices + completedWashes;

  const completionRate = totalBookings
    ? Math.round(
        (completedBookings / totalBookings) * 100
      )
    : 0;

  const radarValues = [
    services.length,
    washes.length,
    enquiries.length,
    usedCars.length,
    spareParts.length,
  ];

  const radarLabels = [
    "Services",
    "Washes",
    "Enquiries",
    "Cars",
    "Parts",
  ];

  const calendarData = useMemo(() => {
    const today = new Date();
    const bookingCounts = new Map<string, number>();

    [...services, ...washes].forEach((booking) => {
      const date = new Date(booking.createdAt);

      if (Number.isNaN(date.getTime())) return;

      const key = getDateKey(date);

      bookingCounts.set(
        key,
        (bookingCounts.get(key) ?? 0) + 1
      );
    });

    const dates: { date: string; count: number }[] = [];

    for (let i = 27; i >= 0; i--) {
      const date = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - i
      );

      const key = getDateKey(date);

      dates.push({
        date: key,
        count: bookingCounts.get(key) ?? 0,
      });
    }

    return dates;
  }, [services, washes]);

  const serviceTypeData = Object.values(
    ServiceTypeOption
  ).map((type) => ({
    label: type,
    count: services.filter((item) =>
      item.servicesRequired?.includes(type)
    ).length,
  }));

  const washPackageData = Object.values(WashPackage).map(
    (type) => ({
      label: type,
      count: washes.filter(
        (item) => item.washPackage === type
      ).length,
    })
  );

  const serviceWorkflow = [
    {
      label: "Registered",
      count: services.filter(
        (item) => item.status === ServiceStatus.REGISTERED
      ).length,
      color: "#38BDF8",
    },
    {
      label: "Vehicle Received",
      count: services.filter(
        (item) =>
          item.status === ServiceStatus.VEHICLE_RECEIVED
      ).length,
      color: "#818CF8",
    },
    {
      label: "Inspection",
      count: services.filter(
        (item) => item.status === ServiceStatus.INSPECTION
      ).length,
      color: "#A78BFA",
    },
    {
      label: "In Progress",
      count: services.filter(
        (item) => item.status === ServiceStatus.IN_PROGRESS
      ).length,
      color: "#FBBF24",
    },
    {
      label: "Ready for Delivery",
      count: services.filter(
        (item) =>
          item.status === ServiceStatus.READY_FOR_DELIVERY
      ).length,
      color: "#34D399",
    },
    {
      label: "Completed / Delivered",
      count: completedServices,
      color: "#22C55E",
    },
  ];

  const washWorkflow = [
    {
      label: "Registered",
      count: washes.filter(
        (item) => item.status === WashStatus.REGISTERED
      ).length,
      color: "#38BDF8",
    },
    {
      label: "Vehicle Received",
      count: washes.filter(
        (item) =>
          item.status === WashStatus.VEHICLE_RECEIVED
      ).length,
      color: "#818CF8",
    },
    {
      label: "Washing in Progress",
      count: washes.filter(
        (item) =>
          item.status === WashStatus.WASHING_IN_PROGRESS
      ).length,
      color: "#FBBF24",
    },
    {
      label: "Completed / Delivered",
      count: completedWashes,
      color: "#22C55E",
    },
  ];

  const filterLabel =
    DATE_FILTERS.find((item) => item.value === dateRange)
      ?.label ?? "30 Days";

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-sky-400" />

            <h2 className="text-xl font-bold text-white">
              Business Insights
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-400">
            Dynamic insights calculated from your RINI Car Care records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-slate-400">
            Booking period:
          </span>

          {DATE_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setDateRange(filter.value)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all duration-200 ${
                dateRange === filter.value
                  ? "border-sky-400/50 bg-sky-500/20 text-sky-200 shadow-sm shadow-sky-950/30"
                  : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <p className="text-xs text-slate-400">
            Service Bookings
          </p>
          <p className="mt-1 text-xl font-bold text-white">
            {services.length}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <p className="text-xs text-slate-400">
            Wash Bookings
          </p>
          <p className="mt-1 text-xl font-bold text-white">
            {washes.length}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <p className="text-xs text-slate-400">
            Total in Period
          </p>
          <p className="mt-1 text-xl font-bold text-sky-300">
            {totalBookings}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <p className="text-xs text-slate-400">
            Selected Period
          </p>
          <p className="mt-1 text-xl font-bold text-white">
            {filterLabel}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartPanel
          title="Business Performance Radar"
          description="Filtered service and wash bookings compared with current enquiry, car and spare-part totals."
          icon={Radar}
          href="/admin"
        >
          <RadarChart
            values={radarValues}
            labels={radarLabels}
          />

          <p className="mt-2 text-center text-xs text-slate-500">
            Enquiries, cars and parts show current all-time totals.
          </p>
        </ChartPanel>

        <ChartPanel
          title="Booking Completion Gauge"
          description={`Completion rate for bookings created during ${filterLabel.toLowerCase()}.`}
          icon={Gauge}
          href="/admin/services"
        >
          {totalBookings === 0 ? (
            <EmptyState message="No service or wash bookings found for this period." />
          ) : (
            <>
              <GaugeChart percentage={completionRate} />

              <div className="mt-2 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/5 p-3 text-center">
                  <p className="text-xl font-bold text-white">
                    {completedBookings}
                  </p>
                  <p className="text-xs text-slate-400">
                    Completed / Delivered
                  </p>
                </div>

                <div className="rounded-xl bg-white/5 p-3 text-center">
                  <p className="text-xl font-bold text-white">
                    {totalBookings}
                  </p>
                  <p className="text-xs text-slate-400">
                    Total Bookings
                  </p>
                </div>
              </div>
            </>
          )}
        </ChartPanel>

        <ChartPanel
          title="Booking Activity Calendar"
          description={`Daily service and wash bookings over the last 28 days, filtered by ${filterLabel.toLowerCase()}. Hover over a day to see its count.`}
          icon={CalendarDays}
          href="/admin/services"
        >
          <CalendarHeatmap counts={calendarData} />
        </ChartPanel>

        <ChartPanel
          title="Service Category Treemap"
          description={`Requested service categories during ${filterLabel.toLowerCase()}.`}
          icon={Layers3}
          href="/admin/services"
        >
          <Treemap items={serviceTypeData} />
        </ChartPanel>

        <ChartPanel
          title="Wash Package Treemap"
          description={`Selected wash packages during ${filterLabel.toLowerCase()}.`}
          icon={Droplets}
          href="/admin/washes"
        >
          <Treemap items={washPackageData} />
        </ChartPanel>

        <ChartPanel
          title="Service Workflow"
          description={`Current status distribution of service bookings created during ${filterLabel.toLowerCase()}.`}
          icon={Wrench}
          href="/admin/services"
        >
          <WorkflowFunnel items={serviceWorkflow} />
        </ChartPanel>

        <ChartPanel
          title="Wash Workflow"
          description={`Current status distribution of wash bookings created during ${filterLabel.toLowerCase()}.`}
          icon={TrendingUp}
          href="/admin/washes"
        >
          <WorkflowFunnel items={washWorkflow} />
        </ChartPanel>
      </div>
    </section>
  );
}
