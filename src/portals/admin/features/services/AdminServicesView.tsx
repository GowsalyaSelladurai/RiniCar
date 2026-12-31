
"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Plus,
  RotateCcw,
  Search,
  Star,
  Wrench,
} from "lucide-react";

import { ServiceStatus, ServiceTypeOption } from "@shared/enums";
import {
  SERVICE_SPECIAL_STATUSES,
  SERVICE_STATUS_FLOW,
} from "@shared/constants/workflows";

import type { ServiceRequest } from "@shared/types";

import {
  formatDateTime,
  formatFullIndianMobile,
} from "@shared/utils/formatters";

import { buildFeedbackRequestWhatsAppPreview } from "@shared/utils/tracking";
import { useAppStore } from "@shared/context/AppStoreContext";

import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  Skeleton,
  type SelectOption,
} from "@shared/components/ui";

import { PageTransition } from "@shared/components/motion/MotionPrimitives";

import {
  WhatsAppPreviewModal,
  type WhatsAppPreviewPayload,
} from "@shared/components/common/WhatsAppPreviewModal";

import {
  getServiceStatusBadgeVariant,
  ServiceDetailModal,
} from "./ServiceDetailModal";

import { ServiceUpdateModal } from "./ServiceUpdateModal";
import { AdminWalkInBookingModal } from "./AdminWalkInBookingModal";

import { ServiceInvoiceModal } from "@shared/components/invoice/ServiceInvoiceModal";

const PAGE_SIZE = 10;

const ALL_STATUS_OPTIONS: SelectOption[] = [
  { label: "All Statuses", value: "" },
  ...[...SERVICE_STATUS_FLOW, ...SERVICE_SPECIAL_STATUSES].map((s) => ({
    label: s,
    value: s,
  })),
];

const SORT_OPTIONS: SelectOption[] = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
];

interface AdminServiceApiRecord {
  id: string | number;
  trackingCode: string;
  customerId: string | number;

  customerName: string;
  whatsappNumber: string;

  carModel: string;
  vehicleBrand?: string | null;
  vehicleModel?: string | null;
  fuelType?: string | null;
  registrationNumber?: string | null;
  kmRun?: number | null;

  servicesRequired?: string[] | null;
  notes?: string | null;
  whatsappConsent?: boolean;

  status: string;
  statusHistory?: ServiceRequest["statusHistory"];

  estimatedDeliveryAt?: string | null;
  nextRecommendedServiceDate?: string | null;

  reportedComplaints?: string | null;
  estimatedCompletionTime?: string | null;

  estimatedCost?: number | null;
  labourCost?: number | null;
  partsTotal?: number | null;

  adminRemarks?: string | null;

  deliveryStatus?: ServiceRequest["deliveryStatus"];

  completedAt?: string | null;
  deliveredAt?: string | null;

  feedbackToken?: string | null;
  feedbackRequestedAt?: string | null;

  serviceItems?: ServiceRequest["serviceItems"];
  billing?: ServiceRequest["billing"];
  invoiceHistory?: ServiceRequest["invoiceHistory"];

  createdAt: string;
  updatedAt: string;
  createdByRole?: string;
}

/**
 * Converts the PostgreSQL API response into the frontend ServiceRequest type.
 * Billing information is deliberately included so it is not lost during mapping.
 */
function mapApiServiceToRequest(
  item: AdminServiceApiRecord
): ServiceRequest {
  return {
    id: String(item.id),

    trackingCode: String(item.trackingCode),
    customerId: String(item.customerId),

    customerName: String(item.customerName ?? ""),
    whatsappNumber: String(item.whatsappNumber ?? ""),

    carModel: String(item.carModel ?? ""),

    vehicleBrand: String(item.vehicleBrand ?? ""),
    vehicleModel: String(item.vehicleModel ?? ""),
    fuelType: String(item.fuelType ?? ""),
    registrationNumber: String(item.registrationNumber ?? ""),

    kmRun:
      item.kmRun == null
        ? undefined
        : Number(item.kmRun),

    servicesRequired: Array.isArray(item.servicesRequired)
      ? (item.servicesRequired as ServiceTypeOption[])
      : [],

    notes: String(item.notes ?? ""),
    whatsappConsent: Boolean(item.whatsappConsent),

    status: String(item.status) as ServiceStatus,

    statusHistory: Array.isArray(item.statusHistory)
      ? item.statusHistory
      : [],

    estimatedDeliveryAt:
      item.estimatedDeliveryAt ?? undefined,

    nextRecommendedServiceDate:
      item.nextRecommendedServiceDate ?? undefined,

    reportedComplaints:
      item.reportedComplaints ?? undefined,

    estimatedCompletionTime:
      item.estimatedCompletionTime ?? undefined,

    estimatedCost:
      item.estimatedCost == null
        ? undefined
        : Number(item.estimatedCost),

    labourCost:
      item.labourCost == null
        ? undefined
        : Number(item.labourCost),

    partsTotal:
      item.partsTotal == null
        ? undefined
        : Number(item.partsTotal),

    adminRemarks:
      item.adminRemarks ?? undefined,

    deliveryStatus:
      item.deliveryStatus,
 
    completedAt:
      item.completedAt ?? undefined,

    deliveredAt:
      item.deliveredAt ?? undefined,

    feedbackToken:
      item.feedbackToken ?? undefined,

    feedbackRequestedAt:
      item.feedbackRequestedAt ?? undefined,

    // Important: Preserve database billing information.
    serviceItems:
      item.serviceItems,

    billing:
      item.billing,

    invoiceHistory:
      item.invoiceHistory,

    createdAt: String(item.createdAt),
    updatedAt: String(item.updatedAt),

    createdByRole:
      item.createdByRole === "ADMIN_WALK_IN"
        ? "ADMIN_WALK_IN"
        : "CUSTOMER",
  };
}

export function AdminServicesView() {
  // Feedback continues using the existing AppStore.
  const { serviceFeedbacks } = useAppStore();

  // Service bookings and billing are loaded from PostgreSQL.
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const [page, setPage] = useState(1);

  const [detailTarget, setDetailTarget] =
    useState<ServiceRequest | null>(null);

  const [updateTarget, setUpdateTarget] =
    useState<ServiceRequest | null>(null);

  const [invoiceTarget, setInvoiceTarget] =
    useState<ServiceRequest | null>(null);

  const [walkInOpen, setWalkInOpen] = useState(false);

  const [waPayload, setWaPayload] =
    useState<WhatsAppPreviewPayload | null>(null);

  // Fetch service bookings and billing from database.
  useEffect(() => {
    let active = true;

    async function fetchServices() {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await fetch("/api/admin/services", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load service bookings."
          );
        }

        const records: AdminServiceApiRecord[] =
          Array.isArray(data.services)
            ? data.services
            : [];

        const mappedServices = records.map(mapApiServiceToRequest);

        if (active) {
          setServiceRequests(mappedServices);
        }
      } catch (error) {
        console.error("Admin services fetch error:", error);

        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load service bookings."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchServices();

    return () => {
      active = false;
    };
  }, []);

  // Average customer rating.
  const avgRating =
    serviceFeedbacks.length > 0
      ? (
          serviceFeedbacks.reduce(
            (sum, feedback) => sum + feedback.rating,
            0
          ) / serviceFeedbacks.length
        ).toFixed(1)
      : "0.0";

  // Search, filter and sort.
  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = serviceRequests.filter((req) => {
      if (q) {
        const hay =
          `${req.trackingCode} ${req.customerName} ${req.carModel}`.toLowerCase();

        if (!hay.includes(q)) return false;
      }

      if (statusFilter && req.status !== statusFilter) {
        return false;
      }

      if (fromDate) {
        const fromMs = new Date(
          `${fromDate}T00:00:00`
        ).getTime();

        const createdMs = new Date(req.createdAt).getTime();

        if (!Number.isNaN(fromMs) && createdMs < fromMs) {
          return false;
        }
      }

      if (toDate) {
        const toMs = new Date(
          `${toDate}T23:59:59`
        ).getTime();

        const createdMs = new Date(req.createdAt).getTime();

        if (!Number.isNaN(toMs) && createdMs > toMs) {
          return false;
        }
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();

      return sortOrder === "newest"
        ? timeB - timeA
        : timeA - timeB;
    });
  }, [
    serviceRequests,
    search,
    statusFilter,
    fromDate,
    toDate,
    sortOrder,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredServices.length / PAGE_SIZE)
  );

  const safePage = Math.min(page, totalPages);

  const paginated = filteredServices.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasFilters = Boolean(
    search || statusFilter || fromDate || toDate
  );

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  return (
    <PageTransition>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="navy" size="sm">
                Service Workflow
              </Badge>

              <Badge variant="silver" size="sm">
                {serviceRequests.length} Total Records
              </Badge>
            </div>

            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Car Service Management
            </h1>

            <p className="text-sm text-white mt-1">
              Inspect multi-brand service requests, update workshop stages,
              and preview customer WhatsApp updates.
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setWalkInOpen(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            New Walk-In Job Card
          </Button>
        </div>

        {/* Search & Filters */}
        <Card
          variant="default"
          padding="md"
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">

            <div className="md:col-span-4">
              <Input
                label="Search Bookings"
                placeholder="Tracking code, customer, or vehicle..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>

            <div className="md:col-span-3">
              <Select
                label="Service Status"
                options={ALL_STATUS_OPTIONS}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="md:col-span-2">
              <Input
                label="From Date"
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="md:col-span-2">
              <Input
                label="To Date"
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="md:col-span-1">
              <Select
                label="Sort"
                options={SORT_OPTIONS}
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(
                    e.target.value as "newest" | "oldest"
                  )
                }
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-white font-medium">
              Showing{" "}
              <strong className="text-white">
                {filteredServices.length}
              </strong>{" "}
              of{" "}
              <strong className="text-white">
                {serviceRequests.length}
              </strong>{" "}
              service bookings
            </span>

            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </Card>

        {/* API Error */}
        {loadError && (
          <Card variant="default" padding="md">
            <p className="text-sm text-red-400">
              {loadError}
            </p>
          </Card>
        )}

        {/* Table / Mobile Cards */}
        {isLoading ? (
          <Card
            variant="default"
            padding="md"
            className="space-y-3"
          >
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </Card>
        ) : paginated.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
              <Wrench className="h-6 w-6" />
            </div>

            <h2 className="font-display text-lg font-bold text-white">
              No Service Bookings Found
            </h2>

            <p className="text-sm text-white mt-1">
              Try adjusting your search query, status filter, or date range.
            </p>

            {hasFilters && (
              <div className="mt-4">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={clearFilters}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </Card>
        ) : (
          <>
            {/* Desktop Table */}
            <Card
              variant="default"
              padding="none"
              className="hidden lg:block overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.06] border-b border-white/12 text-white">
                    <tr>
                      <th className="py-3.5 px-4 font-bold">
                        Tracking Code
                      </th>

                      <th className="py-3.5 px-4 font-bold">
                        Customer
                      </th>

                      <th className="py-3.5 px-4 font-bold">
                        Mobile
                      </th>

                      <th className="py-3.5 px-4 font-bold">
                        Vehicle
                      </th>

                      <th className="py-3.5 px-4 font-bold">
                        Requested Services
                      </th>

                      <th className="py-3.5 px-4 font-bold">
                        Booking Date
                      </th>

                      <th className="py-3.5 px-4 font-bold">
                        Status
                      </th>

                      <th className="py-3.5 px-4 font-bold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/10">
                    {paginated.map((req) => (
                      <tr
                        key={req.id}
                        className="hover:bg-white/[0.04] transition-colors"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-white">
                          {req.trackingCode}
                        </td>

                        <td className="py-3.5 px-4 font-semibold text-white">
                          {req.customerName}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-white">
                          <a
                            href={`tel:${formatFullIndianMobile(
                              req.whatsappNumber
                            ).replace(/\s+/g, "")}`}
                            className="hover:underline"
                          >
                            {formatFullIndianMobile(
                              req.whatsappNumber
                            )}
                          </a>
                        </td>

                        <td className="py-3.5 px-4 font-medium text-white">
                          {req.carModel}
                        </td>

                        <td className="py-3.5 px-4 max-w-[220px]">
                          <div className="flex flex-wrap gap-1">
                            {req.servicesRequired.slice(0, 2).map((s) => (
                              <Badge
                                key={s}
                                variant="default"
                                size="sm"
                              >
                                {s}
                              </Badge>
                            ))}

                            {req.servicesRequired.length > 2 && (
                              <Badge variant="silver" size="sm">
                                +{req.servicesRequired.length - 2}
                              </Badge>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-mono text-white">
                          {formatDateTime(req.createdAt)}
                        </td>

                        <td className="py-3.5 px-4">
                          <Badge
                            variant={getServiceStatusBadgeVariant(
                              req.status as ServiceStatus
                            )}
                            dot
                            size="sm"
                          >
                            {req.status}
                          </Badge>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setDetailTarget(req)}
                              leftIcon={
                                <Eye className="h-3.5 w-3.5" />
                              }
                            >
                              Details
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setUpdateTarget(req)}
                              leftIcon={
                                <Edit3 className="h-3.5 w-3.5" />
                              }
                            >
                              Update
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile / Tablet Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
              {paginated.map((req) => (
                <Card
                  key={req.id}
                  variant="default"
                  padding="md"
                  className="space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-sm font-bold text-white">
                        {req.trackingCode}
                      </p>

                      <p className="font-bold text-white text-sm">
                        {req.carModel}
                      </p>
                    </div>

                    <Badge
                      variant={getServiceStatusBadgeVariant(
                        req.status as ServiceStatus
                      )}
                      dot
                      size="sm"
                    >
                      {req.status}
                    </Badge>
                  </div>

                  <div className="text-xs text-white space-y-1">
                    <p>
                      {req.customerName} •{" "}
                      <span className="font-mono">
                        <a
                          href={`tel:${formatFullIndianMobile(
                            req.whatsappNumber
                          ).replace(/\s+/g, "")}`}
                          className="hover:underline"
                        >
                          {formatFullIndianMobile(
                            req.whatsappNumber
                          )}
                        </a>
                      </span>
                    </p>

                    <p className="font-mono">
                      {formatDateTime(req.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {req.servicesRequired.map((s) => (
                      <Badge
                        key={s}
                        variant="default"
                        size="sm"
                      >
                        {s}
                      </Badge>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-white/12 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDetailTarget(req)}
                      leftIcon={
                        <Eye className="h-3.5 w-3.5" />
                      }
                    >
                      Details
                    </Button>

                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setUpdateTarget(req)}
                      leftIcon={
                        <Edit3 className="h-3.5 w-3.5" />
                      }
                    >
                      Update Status
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="text-white">
                  Page {safePage} of {totalPages}
                </span>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() =>
                      setPage((p) => Math.max(1, p - 1))
                    }
                    leftIcon={
                      <ChevronLeft className="h-3.5 w-3.5" />
                    }
                  >
                    Prev
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
                    rightIcon={
                      <ChevronRight className="h-3.5 w-3.5" />
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Customer Feedback & Ratings Summary */}
        <Card
          variant="default"
          padding="md"
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Star className="h-5 w-5 text-white" />
                Customer Feedback &amp; Ratings
              </h2>

              <p className="text-xs text-white mt-0.5">
                One-time feedback links become eligible 2 days after service
                delivery/completion.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="info" size="sm">
                Avg Rating: {avgRating} / 5
              </Badge>

              <Badge variant="silver" size="sm">
                {serviceFeedbacks.length} Feedback
                {serviceFeedbacks.length === 1 ? "" : "s"}
              </Badge>
            </div>
          </div>

          {serviceFeedbacks.length === 0 ? (
            <p className="text-xs text-white">
              No customer feedback submitted yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {serviceFeedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className="rounded-xl bg-white/[0.06] border border-white/15 p-3.5 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-white">
                      {fb.trackingCode} • {fb.carModel}
                    </span>

                    <Badge variant="navy" size="sm">
                      {fb.rating} ★
                    </Badge>
                  </div>

                  <p className="text-white">
                    {fb.comment}
                  </p>

                  <p className="text-[11px] text-white/80">
                    By {fb.customerName} •{" "}
                    {formatDateTime(fb.submittedAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Modals */}
      <ServiceDetailModal
        booking={detailTarget}
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        onOpenUpdate={(booking) => setUpdateTarget(booking)}
        onOpenInvoice={(booking) => setInvoiceTarget(booking)}
        onOpenFeedbackWhatsApp={(booking) => {
          if (!booking.feedbackToken) return;

          setWaPayload({
            customerName: booking.customerName,
            recipientNumber: booking.whatsappNumber,
            trackingCode: booking.trackingCode,
            trigger: "2-Day Feedback Request",
            messageBody: buildFeedbackRequestWhatsAppPreview({
              customerName: booking.customerName,
              trackingCode: booking.trackingCode,
              feedbackToken: booking.feedbackToken,
            }),
          });
        }}
      />

      <ServiceUpdateModal
        booking={updateTarget}
        isOpen={Boolean(updateTarget)}
        onClose={() => setUpdateTarget(null)}
        onStatusUpdatedWithWhatsApp={(payload) =>
          setWaPayload(payload)
        }
      />

      <AdminWalkInBookingModal
        isOpen={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        onCreated={(_booking, payload) =>
          setWaPayload(payload)
        }
      />

      <ServiceInvoiceModal
        booking={invoiceTarget}
        isOpen={Boolean(invoiceTarget)}
        onClose={() => setInvoiceTarget(null)}
        onOpenWhatsApp={(payload) =>
          setWaPayload(payload)
        }
      />

      <WhatsAppPreviewModal
        isOpen={Boolean(waPayload)}
        onClose={() => setWaPayload(null)}
        payload={waPayload}
      />
    </PageTransition>
  );
}
