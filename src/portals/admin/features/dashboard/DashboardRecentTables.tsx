"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Droplets, MessageSquare, Wrench } from "lucide-react";
import { EnquiryStatus, ServiceStatus, WashStatus } from "@shared/enums";
import { useAppStore } from "@shared/context/AppStoreContext";
import { formatDateTime } from "@shared/utils/formatters";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  type BadgeVariant,
} from "@shared/components/ui";

function getBookingBadgeVariant(
  status: ServiceStatus | WashStatus
): BadgeVariant {
  switch (status) {
    case ServiceStatus.COMPLETED:
    case WashStatus.COMPLETED:
    case WashStatus.DELIVERED:
      return "success";
    case ServiceStatus.IN_PROGRESS:
    case ServiceStatus.READY_FOR_DELIVERY:
    case WashStatus.WASHING_IN_PROGRESS:
      return "info";
    case ServiceStatus.ON_HOLD:
      return "warning";
    case ServiceStatus.CANCELLED:
      return "danger";
    default:
      return "navy";
  }
}

function getEnquiryBadgeVariant(status: EnquiryStatus): BadgeVariant {
  switch (status) {
    case EnquiryStatus.NEW:
      return "info";
    case EnquiryStatus.CONTACTED:
      return "warning";
    case EnquiryStatus.CONVERTED:
      return "navy";
    case EnquiryStatus.CLOSED:
      return "success";
  }
}

export function DashboardRecentTables() {
  const { serviceRequests, washRequests, enquiries } = useAppStore();

  const recentServices = serviceRequests.slice(0, 5);
  const recentWashes = washRequests.slice(0, 5);
  const recentEnquiries = enquiries.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Car Service Bookings */}
        <Card variant="default" padding="md">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-white" />
              <CardTitle className="text-base text-white">
                Recent Service Bookings
              </CardTitle>
            </div>
            <Link href="/admin/services">
              <Button
                variant="ghost"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentServices.length === 0 ? (
              <p className="text-sm text-white py-6 text-center">
                No service bookings recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-white/10">
                {recentServices.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white">
                          {item.trackingCode}
                        </span>
                        <span className="font-semibold text-white truncate">
                          {item.carModel}
                        </span>
                      </div>
                      <p className="text-white mt-0.5">
                        {item.customerName} •{" "}
                        {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={getBookingBadgeVariant(item.status)}
                        size="sm"
                      >
                        {item.status}
                      </Badge>
                      <Link
                        href="/admin/services"
                        className="text-xs font-semibold text-white hover:text-white"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Car Wash Bookings */}
        <Card variant="default" padding="md">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-white" />
              <CardTitle className="text-base text-white">
                Recent Wash Bookings
              </CardTitle>
            </div>
            <Link href="/admin/washes">
              <Button
                variant="ghost"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentWashes.length === 0 ? (
              <p className="text-sm text-white py-6 text-center">
                No car wash bookings recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-white/10">
                {recentWashes.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white">
                          {item.trackingCode}
                        </span>
                        <span className="font-semibold text-white truncate">
                          {item.carModel}
                        </span>
                      </div>
                      <p className="text-white mt-0.5">
                        {item.customerName} • {item.washPackage}{" "}
                        • {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={getBookingBadgeVariant(item.status)}
                        size="sm"
                      >
                        {item.status}
                      </Badge>
                      <Link
                        href="/admin/washes"
                        className="text-xs font-semibold text-white hover:text-white"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Enquiries Overview */}
      <Card variant="default" padding="md">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-white" />
            <CardTitle className="text-base text-white">
              Recent Customer Enquiries
            </CardTitle>
          </div>
          <Link href="/admin/enquiries">
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentEnquiries.length === 0 ? (
            <p className="text-sm text-white py-6 text-center">
              No customer enquiries submitted yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/12 text-white">
                    <th className="py-2.5 pr-4 font-semibold">Category</th>
                    <th className="py-2.5 pr-4 font-semibold">Customer</th>
                    <th className="py-2.5 pr-4 font-semibold">
                      Reference Vehicle / Part
                    </th>
                    <th className="py-2.5 pr-4 font-semibold">Submitted</th>
                    <th className="py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {recentEnquiries.map((enq) => (
                    <tr key={enq.id}>
                      <td className="py-3 pr-4">
                        <Badge variant="silver" size="sm">
                          {enq.type === "CAR"
                            ? "Used Car"
                            : enq.type === "PART"
                              ? "Spare Parts"
                              : "General"}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 font-semibold text-white">
                        {enq.customerName}
                      </td>
                      <td className="py-3 pr-4 text-white max-w-[240px] truncate">
                        {enq.targetLabel ?? enq.vehicleModel ?? "General Query"}
                      </td>
                      <td className="py-3 pr-4 font-mono text-white">
                        {formatDateTime(enq.createdAt)}
                      </td>
                      <td className="py-3">
                        <Badge
                          variant={getEnquiryBadgeVariant(enq.status)}
                          size="sm"
                        >
                          {enq.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
