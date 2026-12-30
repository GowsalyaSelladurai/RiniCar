"use client";

import React, { useMemo, useState } from "react";
import {
  CarFront,
  CheckCircle2,
  Droplets,
  Eye,
  Phone,
  RotateCcw,
  Search,
  Wrench,
} from "lucide-react";
import { ServiceStatus, WashStatus } from "@shared/enums";
import {
  SERVICE_SPECIAL_STATUSES,
  SERVICE_STATUS_FLOW,
  WASH_STATUS_FLOW,
} from "@shared/constants/workflows";
import type { ServiceRequest, WashRequest } from "@shared/types";
import {
  formatDateTime,
  formatFullIndianMobile,
} from "@shared/utils/formatters";
import {
  buildVehicleProfiles,
  type VehicleProfile,
} from "@shared/utils/vehicleProfiles";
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
import { getServiceStatusBadgeVariant } from "@portals/admin/features/services/ServiceDetailModal";
import {
  AdminWalkInBookingModal,
  type WalkInInitialVehicle,
} from "@portals/admin/features/services/AdminWalkInBookingModal";
import { ServiceUpdateModal } from "@portals/admin/features/services/ServiceUpdateModal";
import { getWashStatusBadgeVariant } from "@portals/admin/features/washes/WashDetailModal";
import { WashUpdateModal } from "@portals/admin/features/washes/WashUpdateModal";
import {
  WhatsAppPreviewModal,
  type WhatsAppPreviewPayload,
} from "@shared/components/common/WhatsAppPreviewModal";
import { VehicleProfileModal } from "./VehicleProfileModal";

const SERVICE_FILTER_OPTIONS: SelectOption[] = [
  { label: "All Service Statuses", value: "" },
  ...[...SERVICE_STATUS_FLOW, ...SERVICE_SPECIAL_STATUSES].map((s) => ({
    label: s,
    value: s,
  })),
];

const WASH_FILTER_OPTIONS: SelectOption[] = [
  { label: "All Wash Statuses", value: "" },
  ...WASH_STATUS_FLOW.map((s) => ({ label: s, value: s })),
];

export function AdminAllCarsView() {
  const { isHydrated, serviceRequests, washRequests } = useAppStore();

  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [serviceStatusFilter, setServiceStatusFilter] = useState("");
  const [washStatusFilter, setWashStatusFilter] = useState("");

  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(
    null
  );
  const [editServiceTarget, setEditServiceTarget] =
    useState<ServiceRequest | null>(null);
  const [editWashTarget, setEditWashTarget] = useState<WashRequest | null>(
    null
  );
  const [newVisitSeed, setNewVisitSeed] =
    useState<WalkInInitialVehicle | null>(null);
  const [waPreview, setWaPreview] = useState<WhatsAppPreviewPayload | null>(
    null
  );

  const profiles = useMemo(
    () => buildVehicleProfiles(serviceRequests, washRequests),
    [serviceRequests, washRequests]
  );

  const selectedProfile: VehicleProfile | null = useMemo(() => {
    if (!selectedProfileId) return null;
    return profiles.find((p) => p.id === selectedProfileId) ?? null;
  }, [profiles, selectedProfileId]);

  const brandOptions: SelectOption[] = useMemo(() => {
    const unique = Array.from(
      new Set(profiles.map((p) => p.vehicleBrand).filter(Boolean))
    ).sort();
    return [
      { label: "All Brands", value: "" },
      ...unique.map((b) => ({ label: b, value: b })),
    ];
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (q) {
        const hay =
          `${p.registrationNumber} ${p.customerName} ${p.whatsappNumber} ${p.vehicleBrand} ${p.vehicleModel} ${p.carModel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (brandFilter && p.vehicleBrand !== brandFilter) return false;
      if (
        serviceStatusFilter &&
        p.latestServiceStatus !== serviceStatusFilter
      ) {
        return false;
      }
      if (washStatusFilter && p.latestWashStatus !== washStatusFilter) {
        return false;
      }
      return true;
    });
  }, [
    profiles,
    search,
    brandFilter,
    serviceStatusFilter,
    washStatusFilter,
  ]);

  const kpis = useMemo(() => {
    const totalVehicles = profiles.length;
    const underService = profiles.filter(
      (p) =>
        p.latestServiceStatus &&
        p.latestServiceStatus !== ServiceStatus.COMPLETED &&
        p.latestServiceStatus !== ServiceStatus.CANCELLED
    ).length;
    const completedService = profiles.filter(
      (p) => p.latestServiceStatus === ServiceStatus.COMPLETED
    ).length;
    const underWash = profiles.filter(
      (p) =>
        p.latestWashStatus &&
        p.latestWashStatus !== WashStatus.COMPLETED &&
        p.latestWashStatus !== WashStatus.DELIVERED
    ).length;
    return { totalVehicles, underService, completedService, underWash };
  }, [profiles]);

  const hasFilters = Boolean(
    search || brandFilter || serviceStatusFilter || washStatusFilter
  );

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="info" size="sm">
                Central Vehicle Registry
              </Badge>
              <Badge variant="silver" size="sm">
                {profiles.length} Vehicles
              </Badge>
            </div>
            <h1 className="text-white font-display text-2xl sm:text-3xl font-extrabold">
              All Cars Management
            </h1>
            <p className="text-sm text-white mt-1">
              Centralized customer vehicles, complete service/wash history,
              intake condition reports, and editable billing.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Card variant="default" padding="md" className="space-y-1">
            <div className="flex items-center justify-between text-xs text-white/80">
              <span>Total Registered Vehicles</span>
              <CarFront className="h-4 w-4 text-white" />
            </div>
            <p className="text-2xl font-extrabold text-white font-mono">
              {kpis.totalVehicles}
            </p>
          </Card>

          <Card variant="default" padding="md" className="space-y-1">
            <div className="flex items-center justify-between text-xs text-white/80">
              <span>Currently Under Service</span>
              <Wrench className="h-4 w-4 text-white" />
            </div>
            <p className="text-2xl font-extrabold text-white font-mono">
              {kpis.underService}
            </p>
          </Card>

          <Card variant="default" padding="md" className="space-y-1">
            <div className="flex items-center justify-between text-xs text-white/80">
              <span>Completed Service</span>
              <CheckCircle2 className="h-4 w-4 text-white" />
            </div>
            <p className="text-2xl font-extrabold text-white font-mono">
              {kpis.completedService}
            </p>
          </Card>

          <Card variant="default" padding="md" className="space-y-1">
            <div className="flex items-center justify-between text-xs text-white/80">
              <span>Currently Under Wash</span>
              <Droplets className="h-4 w-4 text-white" />
            </div>
            <p className="text-2xl font-extrabold text-white font-mono">
              {kpis.underWash}
            </p>
          </Card>
        </div>

        {/* Search & Filters */}
        <Card variant="default" padding="md" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className="md:col-span-5">
              <Input
                label="Search Vehicles"
                placeholder="Reg. no, customer name, mobile, brand or model..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="md:col-span-2">
              <Select
                label="Brand"
                options={brandOptions}
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
              />
            </div>
            <div className="md:col-span-3">
              <Select
                label="Service Status"
                options={SERVICE_FILTER_OPTIONS}
                value={serviceStatusFilter}
                onChange={(e) => setServiceStatusFilter(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <Select
                label="Wash Status"
                options={WASH_FILTER_OPTIONS}
                value={washStatusFilter}
                onChange={(e) => setWashStatusFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-white font-medium">
              Showing{" "}
              <strong className="text-white">{filteredProfiles.length}</strong>{" "}
              of <strong className="text-white">{profiles.length}</strong>{" "}
              vehicles
            </span>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setBrandFilter("");
                  setServiceStatusFilter("");
                  setWashStatusFilter("");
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
        ) : filteredProfiles.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center max-w-lg mx-auto"
          >
            <div className="mx-auto h-12 w-12 rounded-2xl bg-[#104E78]/15 text-white flex items-center justify-center mb-3">
              <CarFront className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-white">
              No Vehicles Found
            </h2>
            <p className="text-sm text-white mt-1">
              Try adjusting your search or filter criteria.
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
                      <th className="py-3.5 px-4 font-bold">
                        Registration No.
                      </th>
                      <th className="py-3.5 px-4 font-bold">Customer</th>
                      <th className="py-3.5 px-4 font-bold">
                        Vehicle &amp; Fuel
                      </th>
                      <th className="py-3.5 px-4 font-bold">
                        Current Job Status
                      </th>
                      <th className="py-3.5 px-4 font-bold">
                        Services Progress
                      </th>
                      <th className="py-3.5 px-4 font-bold">
                        Delivery Status
                      </th>
                      <th className="py-3.5 px-4 font-bold text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredProfiles.map((p) => (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedProfileId(p.id)}
                        className="hover:bg-white/[0.05] transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-white">
                          {p.registrationNumber}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-white">
                            {p.customerName}
                          </p>
                          <a
                            href={`tel:${formatFullIndianMobile(p.whatsappNumber).replace(/\s+/g, "")}`}
                            onClick={(e) => e.stopPropagation()}
                            className="font-mono text-[11px] text-white/80 hover:underline inline-flex items-center gap-1"
                          >
                            <Phone className="h-3 w-3" />
                            {formatFullIndianMobile(p.whatsappNumber)}
                          </a>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-white">
                            {p.vehicleBrand} {p.vehicleModel}
                          </p>
                          {p.fuelType && (
                            <span className="text-[11px] text-white/80">
                              {p.fuelType}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {p.currentJobCard ? (
                              <Badge
                                variant={getServiceStatusBadgeVariant(
                                  p.currentJobCard.status
                                )}
                                dot
                                size="sm"
                              >
                                {p.currentJobCard.status}
                              </Badge>
                            ) : (
                              <Badge variant="silver" size="sm">
                                No Service Job
                              </Badge>
                            )}
                            {p.latestWashStatus && (
                              <Badge
                                variant={getWashStatusBadgeVariant(
                                  p.latestWashStatus
                                )}
                                dot
                                size="sm"
                              >
                                Wash: {p.latestWashStatus}
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-white">
                          {p.totalServiceCount > 0 ? (
                            <span>
                              <strong>{p.completedServiceCount}</strong> /{" "}
                              {p.totalServiceCount} Completed
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={
                              p.deliveryStatusLabel === "Delivered" ||
                              p.deliveryStatusLabel === "Ready for Delivery"
                                ? "success"
                                : "silver"
                            }
                            size="sm"
                          >
                            {p.deliveryStatusLabel}
                          </Badge>
                        </td>
                        <td
                          className="py-3.5 px-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            leftIcon={<Eye className="h-3.5 w-3.5" />}
                            onClick={() => setSelectedProfileId(p.id)}
                          >
                            Open Profile
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
              {filteredProfiles.map((p) => (
                <Card
                  key={p.id}
                  variant="default"
                  padding="md"
                  className="space-y-3 cursor-pointer"
                  onClick={() => setSelectedProfileId(p.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-sm font-bold text-white">
                        {p.registrationNumber}
                      </p>
                      <p className="font-bold text-white text-sm">
                        {p.vehicleBrand} {p.vehicleModel}
                        {p.fuelType ? ` • ${p.fuelType}` : ""}
                      </p>
                    </div>
                    <Badge variant="silver" size="sm">
                      {p.services.length + p.washes.length} Visits
                    </Badge>
                  </div>

                  <div className="text-xs text-white space-y-1">
                    <p className="font-semibold">{p.customerName}</p>
                    <a
                      href={`tel:${formatFullIndianMobile(p.whatsappNumber).replace(/\s+/g, "")}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-mono text-white/85 hover:underline inline-flex items-center gap-1"
                    >
                      <Phone className="h-3 w-3" />
                      {formatFullIndianMobile(p.whatsappNumber)}
                    </a>
                    <p className="font-mono text-white/75">
                      Last visit: {formatDateTime(p.lastActivityAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {p.currentJobCard && (
                      <Badge
                        variant={getServiceStatusBadgeVariant(
                          p.currentJobCard.status
                        )}
                        dot
                        size="sm"
                      >
                        Job: {p.currentJobCard.status}
                      </Badge>
                    )}
                    {p.totalServiceCount > 0 && (
                      <Badge variant="info" size="sm">
                        {p.completedServiceCount}/{p.totalServiceCount} Services
                      </Badge>
                    )}
                    <Badge
                      variant={
                        p.deliveryStatusLabel === "Delivered" ||
                        p.deliveryStatusLabel === "Ready for Delivery"
                          ? "success"
                          : "silver"
                      }
                      size="sm"
                    >
                      {p.deliveryStatusLabel}
                    </Badge>
                  </div>

                  <div className="pt-2 border-t border-white/12 flex justify-end">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProfileId(p.id);
                      }}
                    >
                      Open Profile
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>

      <VehicleProfileModal
        profile={selectedProfile}
        isOpen={Boolean(selectedProfile)}
        onClose={() => setSelectedProfileId(null)}
        onUpdateService={(srv) => setEditServiceTarget(srv)}
        onUpdateWash={(wash) => setEditWashTarget(wash)}
        onNewVisit={(profile) => {
          setNewVisitSeed({
            customerName: profile.customerName,
            whatsappNumber: profile.whatsappNumber,
            vehicleBrand: profile.vehicleBrand,
            vehicleModel: profile.vehicleModel,
            fuelType: profile.fuelType,
            registrationNumber: profile.hasRegistration
              ? profile.registrationNumber
              : "",
            kmRun: profile.kmRun,
          });
        }}
      />

      <AdminWalkInBookingModal
        key={newVisitSeed?.registrationNumber ?? "new-visit"}
        isOpen={Boolean(newVisitSeed)}
        initialVehicle={newVisitSeed}
        onClose={() => setNewVisitSeed(null)}
        onCreated={(_booking, payload) => setWaPreview(payload)}
      />

      <ServiceUpdateModal
        booking={editServiceTarget}
        isOpen={Boolean(editServiceTarget)}
        onClose={() => setEditServiceTarget(null)}
        onStatusUpdatedWithWhatsApp={(payload) => setWaPreview(payload)}
      />

      <WashUpdateModal
        booking={editWashTarget}
        isOpen={Boolean(editWashTarget)}
        onClose={() => setEditWashTarget(null)}
      />

      <WhatsAppPreviewModal
        payload={waPreview}
        isOpen={Boolean(waPreview)}
        onClose={() => setWaPreview(null)}
      />
    </PageTransition>
  );
}
