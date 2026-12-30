"use client";

import React, { useMemo, useState } from "react";
import {
  Droplets,
  Edit3,
  Eye,
  PlusCircle,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { WashStatus } from "@shared/enums";
import { WASH_STATUS_FLOW } from "@shared/constants/workflows";
import type { WashRequest } from "@shared/types";
import {
  formatDateTime,
  formatFullIndianMobile,
} from "@shared/utils/formatters";
import { useAppStore } from "@shared/context/AppStoreContext";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Skeleton,
  useToast,
  type SelectOption,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import {
  WhatsAppPreviewModal,
  type WhatsAppPreviewPayload,
} from "@shared/components/common/WhatsAppPreviewModal";
import { AdminWalkInWashModal } from "./AdminWalkInWashModal";
import { getWashStatusBadgeVariant, WashDetailModal } from "./WashDetailModal";
import { WashUpdateModal } from "./WashUpdateModal";

const STATUS_OPTIONS: SelectOption[] = [
  { label: "All Statuses", value: "" },
  ...WASH_STATUS_FLOW.map((s) => ({ label: s, value: s })),
];

export function AdminWashesView() {
  const { isHydrated, washRequests, deleteWashBooking } = useAppStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [detailTarget, setDetailTarget] = useState<WashRequest | null>(null);
  const [updateTarget, setUpdateTarget] = useState<WashRequest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WashRequest | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [waPreview, setWaPreview] = useState<WhatsAppPreviewPayload | null>(
    null
  );

  const filteredWashes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return washRequests.filter((req) => {
      if (q) {
        const hay =
          `${req.trackingCode} ${req.customerName} ${req.whatsappNumber} ${req.carModel} ${req.registrationNumber ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (statusFilter && req.status !== statusFilter) return false;
      return true;
    });
  }, [washRequests, search, statusFilter]);

  const hasFilters = Boolean(search || statusFilter);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteWashBooking(deleteTarget.trackingCode);
    showToast({
      type: "info",
      title: "Demo Booking Deleted",
      description: `${deleteTarget.trackingCode} removed from LocalStorage.`,
    });
    setDeleteTarget(null);
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="info" size="sm">
                Wash Bay Workflow
              </Badge>
              <Badge variant="silver" size="sm">
                {washRequests.length} Total Bookings
              </Badge>
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Car Wash Management
            </h1>
            <p className="text-sm text-white mt-1">
              Manage car wash bookings and update wash bay stages.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setWalkInOpen(true)}
            leftIcon={<PlusCircle className="h-4 w-4" />}
          >
            New Walk-in Wash Entry
          </Button>
        </div>

        {/* Search & Status Filter */}
        <Card variant="default" padding="md" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className="md:col-span-7">
              <Input
                label="Search Wash Bookings"
                placeholder="Search by tracking code, customer name, or mobile..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="md:col-span-5">
              <Select
                label="Filter by Status"
                options={STATUS_OPTIONS}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-white font-medium">
              Showing{" "}
              <strong className="text-white">
                {filteredWashes.length}
              </strong>{" "}
              of <strong className="text-white">{washRequests.length}</strong>{" "}
              wash bookings
            </span>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("");
                }}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </Card>

        {/* Table / Mobile Cards */}
        {!isHydrated ? (
          <Card variant="default" padding="md" className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </Card>
        ) : filteredWashes.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#104E78]/10 text-white flex items-center justify-center mb-3">
              <Droplets className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              No Wash Bookings Found
            </h2>
            <p className="text-sm text-white mt-1">
              Try adjusting your search or status filter.
            </p>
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
                      <th className="py-3.5 px-4 font-bold">Tracking Code</th>
                      <th className="py-3.5 px-4 font-bold">Customer</th>
                      <th className="py-3.5 px-4 font-bold">Mobile</th>
                      <th className="py-3.5 px-4 font-bold">Vehicle</th>
                      <th className="py-3.5 px-4 font-bold">Wash Package</th>
                      <th className="py-3.5 px-4 font-bold">Booking Date</th>
                      <th className="py-3.5 px-4 font-bold">Status</th>
                      <th className="py-3.5 px-4 font-bold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredWashes.map((req) => (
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
                          <a href={`tel:${formatFullIndianMobile(req.whatsappNumber).replace(/\s+/g, "")}`} className="hover:underline">{formatFullIndianMobile(req.whatsappNumber)}</a>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-white">
                          {req.carModel}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="silver" size="sm">
                            {req.washPackage}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-white">
                          {formatDateTime(req.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={getWashStatusBadgeVariant(
                              req.status as WashStatus
                            )}
                            dot
                            size="sm"
                          >
                            {req.status}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setDetailTarget(req)}
                              leftIcon={<Eye className="h-3.5 w-3.5" />}
                            >
                              Details
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setUpdateTarget(req)}
                              leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                            >
                              Update
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete ${req.trackingCode}`}
                              onClick={() => setDeleteTarget(req)}
                              className="text-white hover:bg-red-500/15 hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
              {filteredWashes.map((req) => (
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
                      variant={getWashStatusBadgeVariant(
                        req.status as WashStatus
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
                        <a href={`tel:${formatFullIndianMobile(req.whatsappNumber).replace(/\s+/g, "")}`} className="hover:underline">{formatFullIndianMobile(req.whatsappNumber)}</a>
                      </span>
                    </p>
                    <p>
                      Package:{" "}
                      <strong className="text-white">
                        {req.washPackage}
                      </strong>
                    </p>
                    <p className="font-mono">{formatDateTime(req.createdAt)}</p>
                  </div>

                  <div className="pt-2 border-t border-white/12 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDetailTarget(req)}
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                    >
                      Details
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setUpdateTarget(req)}
                      leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                    >
                      Update
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${req.trackingCode}`}
                      onClick={() => setDeleteTarget(req)}
                      className="text-white hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>

      <WashDetailModal
        booking={detailTarget}
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        onOpenUpdate={(b) => setUpdateTarget(b)}
      />

      <WashUpdateModal
        booking={updateTarget}
        isOpen={Boolean(updateTarget)}
        onClose={() => setUpdateTarget(null)}
      />

      <AdminWalkInWashModal
        isOpen={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        onCreated={(_booking, payload) => setWaPreview(payload)}
      />

      <WhatsAppPreviewModal
        payload={waPreview}
        isOpen={Boolean(waPreview)}
        onClose={() => setWaPreview(null)}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Demo Wash Booking?"
        description="This removes the selected wash record from LocalStorage."
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmDelete}
            >
              Delete Booking
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">
          Are you sure you want to delete{" "}
          <strong className="font-mono text-white">
            {deleteTarget?.trackingCode}
          </strong>{" "}
          ({deleteTarget?.carModel})?
        </p>
      </Modal>
    </PageTransition>
  );
}
