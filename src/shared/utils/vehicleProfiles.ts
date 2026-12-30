import type {
  PreExistingDamageEntry,
  ServiceRequest,
  ServiceTaskItem,
  WashRequest,
} from "@shared/types";
import { ServiceStatus, WashStatus } from "@shared/enums";
import { normalizeIndianMobile } from "@shared/utils/formatters";

export function getNormalizedServiceItems(
  req: ServiceRequest
): ServiceTaskItem[] {
  if (req.serviceItems && req.serviceItems.length > 0) {
    return req.serviceItems;
  }
  const isDone =
    req.status === ServiceStatus.READY_FOR_DELIVERY ||
    req.status === ServiceStatus.COMPLETED ||
    req.status === ServiceStatus.DELIVERED;

  return req.servicesRequired.map((name, idx) => ({
    id: `srv-task-${req.trackingCode}-${idx}`,
    name,
    status: isDone
      ? "Completed"
      : req.status === ServiceStatus.IN_PROGRESS
        ? "In Progress"
        : "Pending",
    quantity: 1,
    unit: "Job",
    partsUsed: [],
    cost: 0,
    completedAt: isDone ? req.completedAt ?? req.updatedAt : undefined,
  }));
}

export interface VehicleProfile {
  id: string;
  registrationNumber: string;
  hasRegistration: boolean;
  customerName: string;
  whatsappNumber: string;
  vehicleBrand: string;
  vehicleModel: string;
  carModel: string;
  fuelType?: string;
  kmRun?: number;
  services: ServiceRequest[];
  washes: WashRequest[];
  currentJobCard: ServiceRequest | null;
  completedServiceCount: number;
  totalServiceCount: number;
  deliveryStatusLabel: string;
  preExistingDamages: PreExistingDamageEntry[];
  latestServiceStatus?: ServiceStatus;
  latestWashStatus?: WashStatus;
  lastActivityAt: string;
}

export function normalizeRegistrationKey(reg?: string): string {
  return (reg ?? "").trim().toUpperCase().replace(/\s+/g, "");
}

function getVehicleProfileKey(record: {
  registrationNumber?: string;
  whatsappNumber: string;
  carModel: string;
}): string {
  const regKey = normalizeRegistrationKey(record.registrationNumber);
  if (regKey) {
    return `reg:${regKey}`;
  }
  const mobileKey = normalizeIndianMobile(record.whatsappNumber);
  const carKey = record.carModel.trim().toLowerCase().replace(/\s+/g, " ");
  return `cust:${mobileKey}::car:${carKey}`;
}

export function buildVehicleProfiles(
  serviceRequests: ServiceRequest[],
  washRequests: WashRequest[]
): VehicleProfile[] {
  const map = new Map<string, VehicleProfile>();

  const ensureProfile = (
    key: string,
    seed: {
      registrationNumber?: string;
      customerName: string;
      whatsappNumber: string;
      vehicleBrand?: string;
      vehicleModel?: string;
      carModel: string;
      fuelType?: string;
      kmRun?: number;
      updatedAt: string;
    }
  ): VehicleProfile => {
    const existing = map.get(key);
    const cleanReg = seed.registrationNumber?.trim().toUpperCase() || "";
    const parts = seed.carModel.trim().split(/\s+/);
    const fallbackBrand = seed.vehicleBrand?.trim() || parts[0] || "Vehicle";
    const fallbackModel =
      seed.vehicleModel?.trim() || parts.slice(1).join(" ") || seed.carModel;

    if (!existing) {
      const created: VehicleProfile = {
        id: key,
        registrationNumber: cleanReg || "Unregistered",
        hasRegistration: Boolean(cleanReg),
        customerName: seed.customerName,
        whatsappNumber: normalizeIndianMobile(seed.whatsappNumber),
        vehicleBrand: fallbackBrand,
        vehicleModel: fallbackModel,
        carModel: seed.carModel,
        fuelType: seed.fuelType,
        kmRun: seed.kmRun,
        services: [],
        washes: [],
        currentJobCard: null,
        completedServiceCount: 0,
        totalServiceCount: 0,
        deliveryStatusLabel: "No Job Card",
        preExistingDamages: [],
        lastActivityAt: seed.updatedAt,
      };
      map.set(key, created);
      return created;
    }

    // Keep newest metadata
    if (seed.updatedAt > existing.lastActivityAt) {
      existing.lastActivityAt = seed.updatedAt;
      if (seed.customerName) existing.customerName = seed.customerName;
      if (seed.whatsappNumber) {
        existing.whatsappNumber = normalizeIndianMobile(seed.whatsappNumber);
      }
      if (seed.vehicleBrand) existing.vehicleBrand = seed.vehicleBrand;
      if (seed.vehicleModel) existing.vehicleModel = seed.vehicleModel;
      if (seed.carModel) existing.carModel = seed.carModel;
    }
    if (!existing.hasRegistration && cleanReg) {
      existing.registrationNumber = cleanReg;
      existing.hasRegistration = true;
    }
    if (!existing.fuelType && seed.fuelType) {
      existing.fuelType = seed.fuelType;
    }
    if (
      seed.kmRun !== undefined &&
      (existing.kmRun === undefined || seed.kmRun > existing.kmRun)
    ) {
      existing.kmRun = seed.kmRun;
    }

    return existing;
  };

  for (const srv of serviceRequests) {
    const key = getVehicleProfileKey(srv);
    const profile = ensureProfile(key, srv);
    profile.services.push(srv);
    if (srv.preExistingDamages?.length) {
      for (const dmg of srv.preExistingDamages) {
        if (!profile.preExistingDamages.some((d) => d.id === dmg.id)) {
          profile.preExistingDamages.push(dmg);
        }
      }
    }
  }

  for (const wash of washRequests) {
    const key = getVehicleProfileKey(wash);
    const profile = ensureProfile(key, wash);
    profile.washes.push(wash);
    if (wash.preExistingDamages?.length) {
      for (const dmg of wash.preExistingDamages) {
        if (!profile.preExistingDamages.some((d) => d.id === dmg.id)) {
          profile.preExistingDamages.push(dmg);
        }
      }
    }
  }

  const profiles = Array.from(map.values()).map((profile) => {
    const sortedServices = [...profile.services].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    const sortedWashes = [...profile.washes].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );

    const activeJobCard =
      sortedServices.find(
        (s) =>
          s.status !== ServiceStatus.DELIVERED &&
          s.status !== ServiceStatus.CANCELLED
      ) ??
      sortedServices[0] ??
      null;

    const currentItems = activeJobCard
      ? getNormalizedServiceItems(activeJobCard)
      : [];
    const completedCount = currentItems.filter(
      (item) => item.status === "Completed"
    ).length;

    let deliveryLabel = "No Job Card";
    if (activeJobCard) {
      if (
        activeJobCard.status === ServiceStatus.DELIVERED ||
        activeJobCard.deliveryStatus === "Delivered"
      ) {
        deliveryLabel = "Delivered";
      } else if (
        activeJobCard.status === ServiceStatus.READY_FOR_DELIVERY ||
        activeJobCard.deliveryStatus === "Ready for Delivery"
      ) {
        deliveryLabel = "Ready for Delivery";
      } else if (activeJobCard.status === ServiceStatus.CANCELLED) {
        deliveryLabel = "Cancelled";
      } else {
        deliveryLabel = "Pending";
      }
    }

    return {
      ...profile,
      services: sortedServices,
      washes: sortedWashes,
      currentJobCard: activeJobCard,
      completedServiceCount: completedCount,
      totalServiceCount: currentItems.length,
      deliveryStatusLabel: deliveryLabel,
      latestServiceStatus: sortedServices[0]?.status,
      latestWashStatus: sortedWashes[0]?.status,
    };
  });

  return profiles.sort((a, b) =>
    b.lastActivityAt.localeCompare(a.lastActivityAt)
  );
}
