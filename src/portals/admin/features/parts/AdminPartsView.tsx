"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Cog,
  Edit3,
  ExternalLink,
  PackagePlus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { PartAvailability, ThirdPartyOrderStatus } from "@shared/enums";
import type { SparePart, ThirdPartyOrder } from "@shared/types";
import { formatInr } from "@shared/utils/formatters";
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
  type BadgeVariant,
  type SelectOption,
} from "@shared/components/ui";
import { PageTransition } from "@shared/components/motion/MotionPrimitives";
import { useAdminAuth } from "@portals/admin/context/AdminAuthContext";
import { PartFormModal } from "./PartFormModal";
import { ThirdPartyOrderModal } from "./ThirdPartyOrderModal";
import {
  WhatsAppPreviewModal,
  type WhatsAppPreviewPayload,
} from "@shared/components/common/WhatsAppPreviewModal";

const AVAILABILITY_OPTIONS: SelectOption[] = [
  { label: "All Stock Statuses", value: "" },
  ...Object.values(PartAvailability).map((a) => ({ label: a, value: a })),
];

function getPartBadgeVariant(status: PartAvailability): BadgeVariant {
  switch (status) {
    case PartAvailability.IN_STOCK:
      return "success";
    case PartAvailability.LOW_STOCK:
      return "warning";
    case PartAvailability.OUT_OF_STOCK:
      return "danger";
  }
}

export function AdminPartsView() {
  const { isSuperAdmin } = useAdminAuth();
  const {
    isHydrated,
    spareParts,
    deleteSparePart,
    thirdPartyOrders,
    updateThirdPartyOrderStatus,
  } = useAppStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<SparePart | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SparePart | null>(null);
  const [tpOrderOpen, setTpOrderOpen] = useState(false);
  const [editingTpOrder, setEditingTpOrder] = useState<ThirdPartyOrder | null>(
    null
  );
  const [waPayload, setWaPayload] = useState<WhatsAppPreviewPayload | null>(
    null
  );

  const categoryOptions: SelectOption[] = useMemo(() => {
    const cats = Array.from(
      new Set(spareParts.map((p) => p.category).filter((c): c is string => Boolean(c)))
    ).sort();
    return [
      { label: "All Categories", value: "" },
      ...cats.map((c) => ({ label: c, value: c })),
    ];
  }, [spareParts]);

  const filteredParts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return spareParts.filter((part) => {
      if (q) {
        const hay =
          `${part.name} ${part.sku ?? ""} ${part.compatibleMake} ${part.compatibleModel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (categoryFilter && part.category !== categoryFilter) return false;
      if (availabilityFilter && part.availability !== availabilityFilter)
        return false;
      return true;
    });
  }, [spareParts, search, categoryFilter, availabilityFilter]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteSparePart(deleteTarget.id);
    showToast({
      type: "info",
      title: "Spare Part Deleted",
      description: `${deleteTarget.name} removed from LocalStorage.`,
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
                Inventory
              </Badge>
              <Badge variant="silver" size="sm">
                {spareParts.length} Parts
              </Badge>
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              Spare Parts Management
            </h1>
            <p className="text-sm text-white mt-1">
              Add, edit, or update spare parts stock. Changes sync immediately
              to the Customer Spare Parts portal.
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingPart(null);
              setFormOpen(true);
            }}
          >
            Add Part
          </Button>
        </div>

        {/* Search & Filters */}
        <Card variant="default" padding="md" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className="md:col-span-5">
              <Input
                label="Search Spare Parts"
                placeholder="Search by part name, SKU, or brand..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="md:col-span-4">
              <Select
                label="Category"
                options={categoryOptions}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              />
            </div>
            <div className="md:col-span-3">
              <Select
                label="Availability"
                options={AVAILABILITY_OPTIONS}
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-white font-medium">
              Showing{" "}
              <strong className="text-white">{filteredParts.length}</strong>{" "}
              of <strong className="text-white">{spareParts.length}</strong>{" "}
              spare parts
            </span>
            {(search || categoryFilter || availabilityFilter) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("");
                  setAvailabilityFilter("");
                }}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Clear Filters
              </Button>
            )}
          </div>
        </Card>

        {/* Table / Cards */}
        {!isHydrated ? (
          <Card variant="default" padding="md" className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </Card>
        ) : filteredParts.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#0E2E48]/10 text-white flex items-center justify-center mb-3">
              <Cog className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              No Spare Parts Found
            </h2>
            <p className="text-sm text-white mt-1">
              Adjust your search/filters or add a new spare part.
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
                      <th className="py-3.5 px-4 font-bold">Part</th>
                      <th className="py-3.5 px-4 font-bold">Category</th>
                      <th className="py-3.5 px-4 font-bold">Brand</th>
                      <th className="py-3.5 px-4 font-bold">SKU</th>
                      <th className="py-3.5 px-4 font-bold">Price</th>
                      <th className="py-3.5 px-4 font-bold">
                        Stock / Availability
                      </th>
                      <th className="py-3.5 px-4 font-bold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredParts.map((part) => {
                      const thumb =
                        part.images[0] ?? "/images/spare-parts/brake-caliper.jpg";
                      return (
                        <tr
                          key={part.id}
                          className="hover:bg-white/[0.04] transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={thumb}
                                alt={part.name}
                                className="h-11 w-16 rounded-lg object-cover bg-[#0E2E48] border border-white/12 shrink-0"
                              />
                              <div>
                                <p className="font-bold text-white">
                                  {part.name}
                                </p>
                                <p className="text-[11px] text-white">
                                  {part.condition}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-white">
                            {part.category ?? "General"}
                          </td>
                          <td className="py-3 px-4 text-white font-medium">
                            {part.compatibleMake}
                            <span className="block text-[11px] text-white">
                              {part.compatibleModel}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-white">
                            {part.sku ?? "—"}
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-white">
                            {formatInr(part.price)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={getPartBadgeVariant(part.availability)}
                                dot
                                size="sm"
                              >
                                {part.availability}
                              </Badge>
                              <span className="font-mono text-white">
                                ({part.quantity})
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <Link
                                href={`/spare-parts/${part.slug ?? part.id}`}
                                target="_blank"
                              >
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  leftIcon={
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  }
                                >
                                  View
                                </Button>
                              </Link>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditingPart(part);
                                  setFormOpen(true);
                                }}
                                leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                              >
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                aria-label={`Delete ${part.name}`}
                                onClick={() => setDeleteTarget(part)}
                                className="text-white hover:bg-red-500/15"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile / Tablet Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
              {filteredParts.map((part) => {
                const thumb =
                  part.images[0] ?? "/images/spare-parts/brake-caliper.jpg";
                return (
                  <Card
                    key={part.id}
                    variant="default"
                    padding="md"
                    className="space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb}
                        alt={part.name}
                        className="h-14 w-20 rounded-lg object-cover bg-[#0E2E48] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-white text-sm truncate">
                            {part.name}
                          </p>
                          <Badge
                            variant={getPartBadgeVariant(part.availability)}
                            size="sm"
                          >
                            {part.availability}
                          </Badge>
                        </div>
                        <p className="text-xs text-white">
                          {part.compatibleMake} • Qty: {part.quantity}
                        </p>
                        <p className="font-mono font-bold text-sm text-white mt-1">
                          {formatInr(part.price)}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/12 flex items-center justify-end gap-2">
                      <Link
                        href={`/spare-parts/${part.slug ?? part.id}`}
                        target="_blank"
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                        >
                          View
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setEditingPart(part);
                          setFormOpen(true);
                        }}
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${part.name}`}
                        onClick={() => setDeleteTarget(part)}
                        className="text-white hover:bg-red-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
        {/* Third-Party Spare Orders (Admin Breakdown vs Customer Final Total) */}
        <Card variant="default" padding="md" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Third-Party Spare Orders ({thirdPartyOrders.length})
              </h2>
              <p className="text-xs text-white mt-0.5">
                Admin sees Supplier, Product Price, Transport Cost, and Total.
                Customer views and WhatsApp previews show ONLY the final total.
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingTpOrder(null);
                setTpOrderOpen(true);
              }}
              leftIcon={<PackagePlus className="h-4 w-4" />}
            >
              Order Unavailable Part
            </Button>
          </div>

          {thirdPartyOrders.length === 0 ? (
            <p className="text-xs text-white">
              No third-party spare orders recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {thirdPartyOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl bg-white/[0.06] border border-white/15 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-white">
                        {order.orderCode}
                      </span>
                      <span className="font-semibold text-white">
                        {order.partName}
                      </span>
                      {order.linkedTrackingCode && (
                        <Badge variant="info" size="sm">
                          {order.linkedTrackingCode}
                        </Badge>
                      )}
                    </div>
                    <p className="text-white">
                      Supplier: <strong>{order.supplierName}</strong> •{" "}
                      {isSuperAdmin && (
                        <>
                          Product:{" "}
                          <span className="font-mono">
                            {formatInr(order.productPrice)}
                          </span>{" "}
                          + Transport:{" "}
                          <span className="font-mono">
                            {formatInr(order.transportCost)}
                          </span>{" "}
                          ={" "}
                        </>
                      )}
                      <strong className="font-mono">
                        Total {formatInr(order.totalPrice)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isSuperAdmin && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                        onClick={() => {
                          setEditingTpOrder(order);
                          setTpOrderOpen(true);
                        }}
                      >
                        Edit Costs
                      </Button>
                    )}
                    {(
                      [
                        ThirdPartyOrderStatus.ORDERED,
                        ThirdPartyOrderStatus.ARRIVED,
                        ThirdPartyOrderStatus.DELIVERED,
                      ] as const
                    ).map((st) => (
                      <Button
                        key={st}
                        type="button"
                        size="sm"
                        variant={order.status === st ? "primary" : "outline"}
                        onClick={() => {
                          if (order.status === st) return;
                          const res = updateThirdPartyOrderStatus({
                            orderId: order.id,
                            status: st,
                            adminName: "Rini Admin",
                          });
                          if (res.ok && res.whatsappPreview) {
                            setWaPayload({
                              customerName: order.customerName ?? "Customer",
                              recipientNumber:
                                order.whatsappNumber || "9876543210",
                              trackingCode: order.orderCode,
                              trigger: `Order ${st}`,
                              messageBody: res.whatsappPreview,
                            });
                          }
                        }}
                      >
                        {st}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <PartFormModal
        part={editingPart}
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingPart(null);
        }}
      />

      <ThirdPartyOrderModal
        order={editingTpOrder}
        isOpen={tpOrderOpen}
        onClose={() => {
          setTpOrderOpen(false);
          setEditingTpOrder(null);
        }}
        onCreatedWithWhatsApp={(payload) => setWaPayload(payload)}
      />

      <WhatsAppPreviewModal
        isOpen={Boolean(waPayload)}
        onClose={() => setWaPayload(null)}
        payload={waPayload}
      />

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Spare Part?"
        description="This removes the spare part from LocalStorage and the Customer Spare Parts listing."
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
              Delete Part
            </Button>
          </>
        }
      >
        <p className="text-sm text-white">
          Are you sure you want to delete{" "}
          <strong className="text-white">{deleteTarget?.name}</strong>?
        </p>
      </Modal>
    </PageTransition>
  );
}
