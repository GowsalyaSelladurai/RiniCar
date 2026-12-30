"use client";

import React from "react";
import { Droplets, Wrench } from "lucide-react";
import { ServiceStatus, WashStatus } from "@shared/enums";
import {
  SERVICE_SPECIAL_STATUSES,
  SERVICE_STATUS_FLOW,
  WASH_STATUS_FLOW,
} from "@shared/constants/workflows";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shared/components/ui";

function getServiceBarColor(status: ServiceStatus): string {
  switch (status) {
    case ServiceStatus.COMPLETED:
      return "bg-emerald-500/150";
    case ServiceStatus.ON_HOLD:
      return "bg-amber-500/150";
    case ServiceStatus.CANCELLED:
      return "bg-red-500/150";
    case ServiceStatus.IN_PROGRESS:
    case ServiceStatus.READY_FOR_DELIVERY:
      return "bg-[#104E78]";
    default:
      return "bg-[#0E2E48]";
  }
}

function getWashBarColor(status: WashStatus): string {
  switch (status) {
    case WashStatus.COMPLETED:
    case WashStatus.DELIVERED:
      return "bg-emerald-500/150";
    case WashStatus.WASHING_IN_PROGRESS:
      return "bg-[#104E78]";
    default:
      return "bg-[#0E2E48]";
  }
}

export function StatusBreakdownCharts() {
  const { serviceRequests, washRequests } = useAppStore();

  const allServiceStatuses: ServiceStatus[] = [
    ...SERVICE_STATUS_FLOW,
    ...SERVICE_SPECIAL_STATUSES,
  ];

  const totalServices = serviceRequests.length;
  const totalWashes = washRequests.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Car Service Breakdown */}
      <Card variant="metallic" padding="lg">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-white" />
              <CardTitle className="text-lg text-white">
                Car Service Status Breakdown
              </CardTitle>
            </div>
            <Badge variant="navy" size="sm">
              {totalServices} Total
            </Badge>
          </div>
          <CardDescription>
            Live distribution across all 8 service workflow stages.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {allServiceStatuses.map((status) => {
            const count = serviceRequests.filter(
              (s) => s.status === status
            ).length;
            const pct =
              totalServices > 0 ? Math.round((count / totalServices) * 100) : 0;

            return (
              <div key={status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{status}</span>
                  <span className="font-mono text-white">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/[0.06] border border-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${getServiceBarColor(status)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Car Wash Breakdown */}
      <Card variant="metallic" padding="lg">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-white" />
              <CardTitle className="text-lg text-white">
                Car Wash Status Breakdown
              </CardTitle>
            </div>
            <Badge variant="info" size="sm">
              {totalWashes} Total
            </Badge>
          </div>
          <CardDescription>
            Live distribution across all 5 wash bay workflow stages.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3.5">
          {WASH_STATUS_FLOW.map((status) => {
            const count = washRequests.filter((w) => w.status === status).length;
            const pct =
              totalWashes > 0 ? Math.round((count / totalWashes) * 100) : 0;

            return (
              <div key={status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{status}</span>
                  <span className="font-mono text-white">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/[0.06] border border-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${getWashBarColor(status)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
