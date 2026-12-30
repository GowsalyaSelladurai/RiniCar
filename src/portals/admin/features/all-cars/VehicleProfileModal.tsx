"use client";

import React, { useMemo, useState } from "react";
import {
  CarFront,
  ClipboardList,
  Droplets,
  FileText,
  Phone,
  PlusCircle,
  Receipt,
  User,
  Wrench,
} from "lucide-react";
import type { ServiceRequest, WashRequest } from "@shared/types";
import { cn } from "@shared/utils/cn";
import {
  formatDateTime,
  formatFullIndianMobile,
  formatInr,
} from "@shared/utils/formatters";
import {
  getNormalizedServiceItems,
  type VehicleProfile,
} from "@shared/utils/vehicleProfiles";
import { useAppStore } from "@shared/context/AppStoreContext";
import { Badge, Button, Modal } from "@shared/components/ui";
import { JobCardPhotosInput } from "@shared/components/common/JobCardPhotosInput";
import { PreExistingDamageReport } from "@shared/components/common/PreExistingDamageInput";
import { getServiceStatusBadgeVariant } from "@portals/admin/features/services/ServiceDetailModal";
import { getWashStatusBadgeVariant } from "@portals/admin/features/washes/WashDetailModal";
import { ServiceInvoiceModal } from "@shared/components/invoice/ServiceInvoiceModal";
import { CurrentJobCardPanel } from "./CurrentJobCardPanel";
import { EditableBillingSection } from "./EditableBillingSection";
import { WashInvoiceModal } from "./WashInvoiceModal";

type ProfileTab =
  | "OVERVIEW"
  | "CURRENT_JOB"
  | "SERVICES"
  | "WASHES"
  | "BILLING";

interface VehicleProfileModalProps {
  profile: VehicleProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateService?: (booking: ServiceRequest) => void;
  onUpdateWash?: (booking: WashRequest) => void;
  onNewVisit?: (profile: VehicleProfile) => void;
}

export function VehicleProfileModal({
  profile,
  isOpen,
  onClose,
  onUpdateService,
  onUpdateWash,
  onNewVisit,
}: VehicleProfileModalProps) {
  const { thirdPartyOrders } = useAppStore();
  const [tab, setTab] = useState<ProfileTab>("OVERVIEW");
  const [invoiceService, setInvoiceService] = useState<ServiceRequest | null>(
    null
  );
  const [invoiceWash, setInvoiceWash] = useState<WashRequest | null>(null);

  const linkedThirdPartyOrders = useMemo(() => {
    if (!profile) return [];
    const codes = new Set(profile.services.map((s) => s.trackingCode));
    return thirdPartyOrders.filter(
      (o) => o.linkedTrackingCode && codes.has(o.linkedTrackingCode)
    );
  }, [profile, thirdPartyOrders]);

  if (!profile) return null;

  const fullPhone = formatFullIndianMobile(profile.whatsappNumber);
  const telHref = `tel:${fullPhone.replace(/\s+/g, "")}`;

  const tabs: Array<{
    id: ProfileTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "OVERVIEW",
      label: "Overview",
      icon: <CarFront className="h-3.5 w-3.5" />,
    },
    {
      id: "CURRENT_JOB",
      label: `Current Job Card (${profile.completedServiceCount}/${profile.totalServiceCount})`,
      icon: <ClipboardList className="h-3.5 w-3.5" />,
    },
    {
      id: "SERVICES",
      label: `Service History (${profile.services.length})`,
      icon: <Wrench className="h-3.5 w-3.5" />,
    },
    {
      id: "WASHES",
      label: `Wash History (${profile.washes.length})`,
      icon: <Droplets className="h-3.5 w-3.5" />,
    },
    {
      id: "BILLING",
      label: "Billing",
      icon: <Receipt className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`${profile.registrationNumber} • ${profile.carModel}`}
        description={`Central vehicle profile for ${profile.customerName}`}
        size="xl"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#104E78] hover:bg-[#14405F] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              Call {fullPhone}
            </a>
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 pb-3 border-b border-white/12">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition-colors cursor-pointer",
                  tab === t.id
                    ? "bg-[#104E78] border-white/60 text-white"
                    : "bg-white/[0.04] border-white/15 text-white hover:bg-white/[0.08]"
                )}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          {/* OVERVIEW */}
          {tab === "OVERVIEW" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 space-y-3">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <User className="h-4 w-4" />
                  Customer Information
                </h3>
                <div className="space-y-2">
                  <div>
                    <span className="text-white/75 block">Full Name</span>
                    <p className="font-bold text-sm text-white">
                      {profile.customerName}
                    </p>
                  </div>
                  <div>
                    <span className="text-white/75 block">Phone Number</span>
                    <a
                      href={telHref}
                      className="font-mono font-bold text-sm text-white hover:underline inline-flex items-center gap-1.5"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {fullPhone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 space-y-3">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <CarFront className="h-4 w-4" />
                  Vehicle Information
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-white/75 block">Registration No.</span>
                    <p className="font-mono font-bold text-white">
                      {profile.registrationNumber}
                    </p>
                  </div>
                  <div>
                    <span className="text-white/75 block">Brand</span>
                    <p className="font-bold text-white">
                      {profile.vehicleBrand}
                    </p>
                  </div>
                  <div>
                    <span className="text-white/75 block">Model</span>
                    <p className="font-bold text-white">
                      {profile.vehicleModel}
                    </p>
                  </div>
                  <div>
                    <span className="text-white/75 block">Fuel Type</span>
                    <p className="font-bold text-white">
                      {profile.fuelType || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <span className="text-white/75 block">KM Run</span>
                    <p className="font-mono font-bold text-white">
                      {profile.kmRun !== undefined
                        ? `${profile.kmRun.toLocaleString("en-IN")} km`
                        : "Not recorded"}
                    </p>
                  </div>
                  <div>
                    <span className="text-white/75 block">Last Visit</span>
                    <p className="font-semibold text-white">
                      {formatDateTime(profile.lastActivityAt)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <PreExistingDamageReport
                  entries={profile.preExistingDamages}
                />
              </div>
            </div>
          )}

          {/* CURRENT JOB CARD */}
          {tab === "CURRENT_JOB" && (
            <CurrentJobCardPanel
              jobCard={profile.currentJobCard}
              onStartNewVisit={() => {
                if (onNewVisit) {
                  onNewVisit(profile);
                }
              }}
            />
          )}

          {/* SERVICE HISTORY */}
          {tab === "SERVICES" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-white/80">
                  Complete visit history ({profile.services.length} Job Cards)
                </p>
                {onNewVisit && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
                    onClick={() => onNewVisit(profile)}
                  >
                    New Job Card (New Visit)
                  </Button>
                )}
              </div>
              {profile.services.length === 0 ? (
                <p className="text-sm text-white/80">
                  No car service records linked to this vehicle.
                </p>
              ) : (
                profile.services.map((srv) => {
                  const srvItems = getNormalizedServiceItems(srv);
                  const srvDone = srvItems.filter(
                    (i) => i.status === "Completed"
                  ).length;
                  return (
                  <div
                    key={srv.id}
                    className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm font-bold text-white">
                          {srv.trackingCode}
                        </p>
                        <p className="text-white/75">
                          Booked: {formatDateTime(srv.createdAt)} • Services:{" "}
                          <strong className="text-white">
                            {srvDone} / {srvItems.length} Completed
                          </strong>
                        </p>
                      </div>
                      <Badge
                        variant={getServiceStatusBadgeVariant(srv.status)}
                        dot
                      >
                        {srv.status}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {srvItems.map((item) => (
                        <Badge
                          key={item.id}
                          variant={
                            item.status === "Completed"
                              ? "success"
                              : item.status === "In Progress"
                                ? "info"
                                : "silver"
                          }
                          size="sm"
                        >
                          {item.name} ({item.status})
                        </Badge>
                      ))}
                    </div>

                    {srv.reportedComplaints && (
                      <div className="rounded-xl bg-[#0E2E48]/60 border border-white/12 p-2.5">
                        <span className="font-bold text-white block">
                          Complaints:
                        </span>
                        <p className="text-white">{srv.reportedComplaints}</p>
                      </div>
                    )}

                    {(srv.estimatedDeliveryAt || srv.completedAt) && (
                      <div className="flex flex-wrap gap-4 text-white/85">
                        {srv.estimatedDeliveryAt && (
                          <span>
                            Est. Delivery:{" "}
                            <strong className="text-white">
                              {formatDateTime(srv.estimatedDeliveryAt)}
                            </strong>
                          </span>
                        )}
                        {srv.completedAt && (
                          <span>
                            Completed:{" "}
                            <strong className="text-white">
                              {formatDateTime(srv.completedAt)}
                            </strong>
                          </span>
                        )}
                      </div>
                    )}

                    {srv.vehiclePhotos &&
                      Object.values(srv.vehiclePhotos).some(Boolean) && (
                        <JobCardPhotosInput
                          value={srv.vehiclePhotos}
                          onChange={() => {}}
                          readOnly
                        />
                      )}

                    <div className="pt-2 border-t border-white/12 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-white">
                        Invoice Total:{" "}
                        {srv.estimatedCost !== undefined
                          ? formatInr(srv.estimatedCost)
                          : "Pending"}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {onUpdateService && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onUpdateService(srv)}
                          >
                            Update Job Card
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          leftIcon={<FileText className="h-3.5 w-3.5" />}
                          onClick={() => setInvoiceService(srv)}
                        >
                          View Invoice
                        </Button>
                      </div>
                    </div>
                  </div>
                  );
                })
              )}
            </div>
          )}

          {/* WASH HISTORY */}
          {tab === "WASHES" && (
            <div className="space-y-4">
              {profile.washes.length === 0 ? (
                <p className="text-sm text-white/80">
                  No car wash records linked to this vehicle.
                </p>
              ) : (
                profile.washes.map((wash) => (
                  <div
                    key={wash.id}
                    className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm font-bold text-white">
                          {wash.trackingCode}
                        </p>
                        <p className="text-white/75">
                          Wash Date: {formatDateTime(wash.createdAt)}
                        </p>
                      </div>
                      <Badge
                        variant={getWashStatusBadgeVariant(wash.status)}
                        dot
                      >
                        {wash.status}
                      </Badge>
                    </div>

                    <p className="text-white">
                      Package:{" "}
                      <strong>
                        {wash.billing?.washPackage ?? wash.washPackage}
                      </strong>
                    </p>

                    <PreExistingDamageReport
                      entries={wash.preExistingDamages}
                    />

                    <div className="pt-2 border-t border-white/12 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-white">
                        Wash Total:{" "}
                        {wash.estimatedCost !== undefined
                          ? formatInr(wash.estimatedCost)
                          : "Not billed"}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {onUpdateWash && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onUpdateWash(wash)}
                          >
                            Update Wash
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          leftIcon={<FileText className="h-3.5 w-3.5" />}
                          onClick={() => setInvoiceWash(wash)}
                        >
                          View Invoice
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* EDITABLE BILLING */}
          {tab === "BILLING" && (
            <EditableBillingSection
              key={profile.id}
              services={profile.services}
              washes={profile.washes}
              linkedThirdPartyOrders={linkedThirdPartyOrders}
            />
          )}
        </div>
      </Modal>

      <ServiceInvoiceModal
        booking={invoiceService}
        isOpen={Boolean(invoiceService)}
        onClose={() => setInvoiceService(null)}
      />

      <WashInvoiceModal
        booking={invoiceWash}
        isOpen={Boolean(invoiceWash)}
        onClose={() => setInvoiceWash(null)}
      />
    </>
  );
}
