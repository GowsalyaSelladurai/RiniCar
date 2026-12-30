"use client";

import React, { useMemo, useState } from "react";
import {
  Eye,
  MessageSquare,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { EnquiryStatus } from "@shared/enums";
import type { Enquiry } from "@shared/types";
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
  EnquiryDetailModal,
  formatEnquiryTypeLabel,
  getEnquiryStatusBadgeVariant,
} from "./EnquiryDetailModal";

const TYPE_OPTIONS: SelectOption[] = [
  { label: "All Types", value: "" },
  { label: "Used Car", value: "CAR" },
  { label: "Spare Parts", value: "PART" },
  { label: "General", value: "GENERAL" },
];

const STATUS_OPTIONS: SelectOption[] = [
  { label: "All Statuses", value: "" },
  ...Object.values(EnquiryStatus).map((s) => ({ label: s, value: s })),
];

const SORT_OPTIONS: SelectOption[] = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
];

export function AdminEnquiriesView() {
  const { isHydrated, enquiries, deleteEnquiry } = useAppStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const [detailTarget, setDetailTarget] = useState<Enquiry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Enquiry | null>(null);

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = enquiries.filter((enq) => {
      if (q) {
        const typeLabel = formatEnquiryTypeLabel(enq.type);
        const hay =
          `${enq.customerName} ${enq.whatsappNumber} ${typeLabel} ${enq.targetLabel ?? ""} ${enq.vehicleModel ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (typeFilter && enq.type !== typeFilter) return false;
      if (statusFilter && enq.status !== statusFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [enquiries, search, typeFilter, statusFilter, sortOrder]);

  const hasFilters = Boolean(search || typeFilter || statusFilter);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteEnquiry(deleteTarget.id);
    showToast({
      type: "info",
      title: "Demo Enquiry Deleted",
      description: `Enquiry ${deleteTarget.id} removed from LocalStorage.`,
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
              <Badge variant="navy" size="sm">
                Customer Enquiries
              </Badge>
              <Badge variant="silver" size="sm">
                {enquiries.length} Total Enquiries
              </Badge>
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Enquiries Management
            </h1>
            <p className="text-sm text-white mt-1">
              Review Used Car, Spare Parts, and General enquiries from the
              customer portal.
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <Card variant="default" padding="md" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className="md:col-span-5">
              <Input
                label="Search Enquiries"
                placeholder="Customer name, mobile, or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="md:col-span-3">
              <Select
                label="Enquiry Type"
                options={TYPE_OPTIONS}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <Select
                label="Status"
                options={STATUS_OPTIONS}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <Select
                label="Sort"
                options={SORT_OPTIONS}
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as "newest" | "oldest")
                }
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-white font-medium">
              Showing{" "}
              <strong className="text-white">
                {filteredEnquiries.length}
              </strong>{" "}
              of <strong className="text-white">{enquiries.length}</strong>{" "}
              enquiries
            </span>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("");
                  setStatusFilter("");
                }}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </Card>

        {/* List */}
        {!isHydrated ? (
          <Card variant="default" padding="md" className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </Card>
        ) : filteredEnquiries.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              No Enquiries Found
            </h2>
            <p className="text-sm text-white mt-1">
              Try adjusting your search or filters.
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
                      <th className="py-3.5 px-4 font-bold">Customer</th>
                      <th className="py-3.5 px-4 font-bold">Mobile</th>
                      <th className="py-3.5 px-4 font-bold">Enquiry Type</th>
                      <th className="py-3.5 px-4 font-bold">
                        Related Vehicle / Part
                      </th>
                      <th className="py-3.5 px-4 font-bold">Date</th>
                      <th className="py-3.5 px-4 font-bold">Status</th>
                      <th className="py-3.5 px-4 font-bold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredEnquiries.map((enq) => (
                      <tr
                        key={enq.id}
                        className="hover:bg-white/[0.04] transition-colors"
                      >
                        <td className="py-3.5 px-4 font-semibold text-white">
                          {enq.customerName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-white">
                          <a href={`tel:${formatFullIndianMobile(enq.whatsappNumber).replace(/\s+/g, "")}`} className="hover:underline">{formatFullIndianMobile(enq.whatsappNumber)}</a>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="silver" size="sm">
                            {formatEnquiryTypeLabel(enq.type)}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-white max-w-[230px] truncate">
                          {enq.targetLabel ??
                            enq.vehicleModel ??
                            "General Query"}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-white">
                          {formatDateTime(enq.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={getEnquiryStatusBadgeVariant(enq.status)}
                            dot
                            size="sm"
                          >
                            {enq.status}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setDetailTarget(enq)}
                              leftIcon={<Eye className="h-3.5 w-3.5" />}
                            >
                              Details / Status
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Delete enquiry ${enq.id}`}
                              onClick={() => setDeleteTarget(enq)}
                              className="text-white hover:bg-red-500/15"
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
              {filteredEnquiries.map((enq) => (
                <Card
                  key={enq.id}
                  variant="default"
                  padding="md"
                  className="space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="silver" size="sm" className="mb-1">
                        {formatEnquiryTypeLabel(enq.type)}
                      </Badge>
                      <p className="font-bold text-white text-sm">
                        {enq.customerName}
                      </p>
                    </div>
                    <Badge
                      variant={getEnquiryStatusBadgeVariant(enq.status)}
                      dot
                      size="sm"
                    >
                      {enq.status}
                    </Badge>
                  </div>

                  <div className="text-xs text-white space-y-1">
                    <p className="font-mono">
                      <a href={`tel:${formatFullIndianMobile(enq.whatsappNumber).replace(/\s+/g, "")}`} className="hover:underline">{formatFullIndianMobile(enq.whatsappNumber)}</a>
                    </p>
                    <p className="text-white font-medium truncate">
                      {enq.targetLabel ?? enq.vehicleModel ?? "General Query"}
                    </p>
                    <p className="font-mono">{formatDateTime(enq.createdAt)}</p>
                  </div>

                  <div className="pt-2 border-t border-white/12 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setDetailTarget(enq)}
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                    >
                      Details / Status
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete enquiry ${enq.id}`}
                      onClick={() => setDeleteTarget(enq)}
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

      <EnquiryDetailModal
        enquiry={detailTarget}
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Demo Enquiry?"
        description="This removes the selected enquiry from LocalStorage."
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
              Delete Enquiry
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">
          Are you sure you want to delete enquiry{" "}
          <strong className="font-mono text-white">
            {deleteTarget?.id}
          </strong>
          ?
        </p>
      </Modal>
    </PageTransition>
  );
}
