"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  EnquiryStatus,
  NotificationType,
  ServiceStatus,
  ThirdPartyOrderStatus,
  UserRole,
  WashStatus,
  WhatsAppDeliveryStatus,
} from "@shared/enums";
import { TRACKING_PREFIX } from "@shared/constants/workflows";
import type {
  CreateEnquiryRequest,
  CreateServiceBookingRequest,
  CreateWashBookingRequest,
} from "@shared/contracts/requests";
import type {
  AdminActivityLog,
  AdminNotification,
  AdminUser,
  Enquiry,
  JobCardPhotos,
  PreExistingDamageEntry,
  ServiceBillingData,
  ServiceFeedback,
  ServiceRequest,
  ServiceTaskItem,
  SparePart,
  StatusLogEntry,
  WashBillingData,
  ThirdPartyOrder,
  UsedCar,
  WashRequest,
  WhatsAppMessageLog,
  WorkshopSettings,
} from "@shared/types";
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_ENQUIRIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SERVICE_FEEDBACKS,
  INITIAL_SPARE_PARTS,
  INITIAL_STAFF_USERS,
  INITIAL_STORE_STATE,
  INITIAL_THIRD_PARTY_ORDERS,
  INITIAL_USED_CARS,
  INITIAL_WASH_REQUESTS,
  INITIAL_WHATSAPP_LOGS,
  INITIAL_WORKSHOP_SETTINGS,
  STORE_STORAGE_KEY,
  STORE_VERSION,
  type AppStoreState,
} from "@shared/services/mock/initialStoreData";
import { normalizeIndianMobile } from "@shared/utils/formatters";
import { normalizeRegistrationNumber } from "@shared/utils/validators";
import {
  buildDeliveryEstimateWhatsAppPreview,
  buildEnquiryWhatsAppPreview,
  buildReadyForDeliveryWhatsAppPreview,
  buildRegistrationWhatsAppPreview,
  buildStatusUpdateWhatsAppPreview,
  buildThirdPartyOrderWhatsAppPreview,
  generateFeedbackToken,
  generateTrackingCode,
} from "@shared/utils/tracking";
import { getNormalizedServiceItems } from "@shared/utils/vehicleProfiles";

export interface CreateServiceBookingResult {
  ok: boolean;
  booking?: ServiceRequest;
  whatsappPreview?: string;
  error?: string;
}

export interface CreateWashBookingResult {
  ok: boolean;
  booking?: WashRequest;
  whatsappPreview?: string;
  error?: string;
}

export type TrackingLookupResult =
  | {
      found: true;
      module: "SERVICE";
      record: ServiceRequest;
    }
  | {
      found: true;
      module: "WASH";
      record: WashRequest;
    }
  | {
      found: false;
      reason: "NOT_FOUND" | "MOBILE_MISMATCH";
    };

export interface CreateEnquiryResult {
  ok: boolean;
  enquiry?: Enquiry;
  error?: string;
}

export interface UpdateServiceRequestResult {
  ok: boolean;
  updated?: ServiceRequest;
  whatsappPreview?: string;
  statusChanged?: boolean;
  error?: string;
}

interface AppStoreContextValue {
  isHydrated: boolean;
  serviceRequests: ServiceRequest[];
  washRequests: WashRequest[];
  usedCars: UsedCar[];
  spareParts: SparePart[];
  enquiries: Enquiry[];
  notifications: AdminNotification[];
  activityLogs: AdminActivityLog[];
  whatsappLogs: WhatsAppMessageLog[];
  workshopSettings: WorkshopSettings;
  staffUsers: AdminUser[];
  thirdPartyOrders: ThirdPartyOrder[];
  serviceFeedbacks: ServiceFeedback[];
  createServiceBooking: (
    payload: CreateServiceBookingRequest
  ) => CreateServiceBookingResult;
  updateServiceRequest: (params: {
    trackingCode: string;
    newStatus: ServiceStatus;
    adminName: string;
    adminRole: UserRole;
    adminRemarks?: string;
    estimatedCompletionTime?: string;
    estimatedCost?: number;
    overrideReason?: string;
  }) => UpdateServiceRequestResult;
  updateJobCardServiceItem: (params: {
    trackingCode: string;
    itemId: string;
    updates: Partial<Omit<ServiceTaskItem, "id">>;
    adminName: string;
    adminRole: UserRole;
  }) => {
    ok: boolean;
    updated?: ServiceRequest;
    readyForDeliveryPreview?: string;
    error?: string;
  };
  markAllJobCardServicesCompleted: (params: {
    trackingCode: string;
    adminName: string;
    adminRole: UserRole;
  }) => {
    ok: boolean;
    updated?: ServiceRequest;
    readyForDeliveryPreview?: string;
    error?: string;
  };
  markJobCardDelivered: (params: {
    trackingCode: string;
    adminName: string;
    adminRole: UserRole;
  }) => { ok: boolean; updated?: ServiceRequest; error?: string };
  updateServiceJobCard: (params: {
    trackingCode: string;
    adminName: string;
    adminRole: UserRole;
    vehicleBrand?: string;
    vehicleModel?: string;
    fuelType?: string;
    registrationNumber?: string;
    kmRun?: number;
    vehiclePhotos?: JobCardPhotos;
    preExistingDamages?: PreExistingDamageEntry[];
    estimatedDeliveryAt?: string;
    nextRecommendedServiceDate?: string;
    reportedComplaints?: string;
    labourCost?: number;
    partsTotal?: number;
  }) => {
    ok: boolean;
    updated?: ServiceRequest;
    deliveryChanged?: boolean;
    whatsappPreview?: string;
    error?: string;
  };
  submitServiceFeedback: (params: {
    token: string;
    rating: 1 | 2 | 3 | 4 | 5;
    comment: string;
  }) => { ok: boolean; feedback?: ServiceFeedback; error?: string };
  createThirdPartyOrder: (params: {
    partName: string;
    supplierName: string;
    productPrice: number;
    transportCost: number;
    status: ThirdPartyOrderStatus;
    linkedTrackingCode?: string;
    customerName?: string;
    whatsappNumber?: string;
    notes?: string;
    adminName: string;
  }) => { ok: boolean; order?: ThirdPartyOrder; whatsappPreview?: string };
  updateThirdPartyOrderStatus: (params: {
    orderId: string;
    status: ThirdPartyOrderStatus;
    adminName: string;
  }) => { ok: boolean; order?: ThirdPartyOrder; whatsappPreview?: string };
  updateThirdPartyOrder: (params: {
    orderId: string;
    partName: string;
    supplierName: string;
    productPrice: number;
    transportCost: number;
    status: ThirdPartyOrderStatus;
    linkedTrackingCode?: string;
    customerName?: string;
    whatsappNumber?: string;
    notes?: string;
    adminName: string;
  }) => { ok: boolean; order?: ThirdPartyOrder };
  createWashBooking: (
    payload: CreateWashBookingRequest
  ) => Promise<CreateWashBookingResult>;
  refreshWashBookings: () => Promise<void>;
  updateWashStatus: (params: {
    trackingCode: string;
    newStatus: WashStatus;
    adminName: string;
    adminRemarks?: string;
    vehicleBrand?: string;
    vehicleModel?: string;
    fuelType?: string;
    registrationNumber?: string;
    kmRun?: number;
    preExistingDamages?: PreExistingDamageEntry[];
  }) => Promise<{ ok: boolean; error?: string }>;
  saveServiceBilling: (params: {
    trackingCode: string;
    billing: ServiceBillingData;
    adminName: string;
  }) => { ok: boolean; error?: string };
  saveWashBilling: (params: {
    trackingCode: string;
    billing: WashBillingData;
    adminName: string;
  }) => { ok: boolean; error?: string };
  deleteWashBooking: (trackingCode: string) => void;
  addUsedCar: (payload: Omit<UsedCar, "id" | "createdAt">) => UsedCar;
  updateUsedCar: (
    id: string,
    payload: Partial<Omit<UsedCar, "id" | "createdAt">>
  ) => void;
  deleteUsedCar: (id: string) => void;
  addSparePart: (payload: Omit<SparePart, "id" | "createdAt">) => SparePart;
  updateSparePart: (
    id: string,
    payload: Partial<Omit<SparePart, "id" | "createdAt">>
  ) => void;
  deleteSparePart: (id: string) => void;
  createEnquiry: (
    payload: CreateEnquiryRequest & { targetLabel?: string }
  ) => CreateEnquiryResult;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  deleteEnquiry: (id: string) => void;
  toggleNotificationRead: (id: string, read?: boolean) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;
  addStaffUser: (payload: Omit<AdminUser, "id">) => AdminUser;
  updateStaffUser: (
    id: string,
    payload: Partial<Omit<AdminUser, "id">>
  ) => void;
  deleteStaffUser: (id: string) => void;
  updateWorkshopSettings: (payload: Partial<WorkshopSettings>) => void;
  logWhatsAppPreview: (params: {
    trackingCode: string;
    recipientName?: string;
    recipientNumber: string;
    trigger: string;
    messageBody: string;
    deliveryStatus?: WhatsAppDeliveryStatus;
  }) => WhatsAppMessageLog;
  retryWhatsAppLog: (logId: string) => void;
  findBookingByTrackingCode: (
    trackingCode: string,
    lastFourMobile?: string
  ) => TrackingLookupResult;
  resetDemoData: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

function migrateLegacyVehicleImages(cars: UsedCar[]): UsedCar[] {
  const initialById = new Map(INITIAL_USED_CARS.map((c) => [c.id, c.images]));
  const modelPhotoMap: Array<{ match: RegExp; url: string }> = [
    { match: /swift/i, url: "/images/used-cars/maruti-swift.jpg" },
    { match: /creta/i, url: "/images/used-cars/hyundai-creta.jpg" },
    { match: /city/i, url: "/images/used-cars/honda-city.jpg" },
    { match: /nexon/i, url: "/images/used-cars/tata-nexon.jpg" },
    { match: /seltos/i, url: "/images/used-cars/kia-seltos.jpg" },
  ];

  return cars.map((car) => {
    const hasLegacySvg = car.images?.some((img) =>
      img.url.startsWith("/images/cars/") && img.url.endsWith(".svg")
    );
    if (!hasLegacySvg) return car;

    const demoImages = initialById.get(car.id);
    if (demoImages) {
      return { ...car, images: demoImages };
    }

    const label = `${car.make} ${car.model}`;
    const matched = modelPhotoMap.find((m) => m.match.test(label));
    if (!matched) return car;

    return {
      ...car,
      images: car.images.map((img) =>
        img.url.startsWith("/images/cars/") && img.url.endsWith(".svg")
          ? {
              ...img,
              url:
                img.url.includes("interior") && /swift/i.test(label)
                  ? "/images/used-cars/car-interior-swift.jpg"
                  : matched.url,
            }
          : img
      ),
    };
  });
}

function migrateLegacyPartImages(parts: SparePart[]): SparePart[] {
  const initialById = new Map(INITIAL_SPARE_PARTS.map((p) => [p.id, p.images]));
  return parts.map((part) => {
    const hasLegacySvg = part.images?.some(
      (url) => url.startsWith("/images/parts/") && url.endsWith(".svg")
    );
    if (!hasLegacySvg) return part;

    const demoImages = initialById.get(part.id);
    return demoImages ? { ...part, images: demoImages } : part;
  });
}

function normalizeStoredState(raw: unknown): AppStoreState | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<AppStoreState>;
  // Accept both v1 and v2 so existing customer records are always preserved
  if (candidate.version !== 1 && candidate.version !== STORE_VERSION) {
    return null;
  }
  if (!Array.isArray(candidate.serviceRequests)) return null;

  const validServices = candidate.serviceRequests.every(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof item.trackingCode === "string" &&
      typeof item.customerName === "string" &&
      typeof item.whatsappNumber === "string" &&
      typeof item.carModel === "string" &&
      Array.isArray(item.servicesRequired)
  );
  if (!validServices) return null;

  const washRequests = Array.isArray(candidate.washRequests)
    ? candidate.washRequests.filter(
        (item) =>
          item &&
          typeof item === "object" &&
          typeof item.trackingCode === "string" &&
          typeof item.customerName === "string" &&
          typeof item.whatsappNumber === "string" &&
          typeof item.carModel === "string" &&
          typeof item.washPackage === "string"
      )
    : INITIAL_WASH_REQUESTS;

  const usedCars = Array.isArray(candidate.usedCars)
    ? migrateLegacyVehicleImages(candidate.usedCars)
    : INITIAL_USED_CARS;

  const spareParts = Array.isArray(candidate.spareParts)
    ? migrateLegacyPartImages(candidate.spareParts)
    : INITIAL_SPARE_PARTS;

  const enquiries = Array.isArray(candidate.enquiries)
    ? candidate.enquiries
    : INITIAL_ENQUIRIES;

  const notifications = Array.isArray(candidate.notifications)
    ? candidate.notifications
    : INITIAL_NOTIFICATIONS;

  const activityLogs = Array.isArray(candidate.activityLogs)
    ? candidate.activityLogs
    : INITIAL_ACTIVITY_LOGS;

  const whatsappLogs = Array.isArray(candidate.whatsappLogs)
    ? candidate.whatsappLogs
    : INITIAL_WHATSAPP_LOGS;

  const workshopSettings =
    candidate.workshopSettings &&
    typeof candidate.workshopSettings === "object"
      ? { ...INITIAL_WORKSHOP_SETTINGS, ...candidate.workshopSettings }
      : INITIAL_WORKSHOP_SETTINGS;

  const staffUsers = Array.isArray(candidate.staffUsers)
    ? candidate.staffUsers
    : INITIAL_STAFF_USERS;

  const thirdPartyOrders = Array.isArray(candidate.thirdPartyOrders)
    ? candidate.thirdPartyOrders
    : INITIAL_THIRD_PARTY_ORDERS;

  const serviceFeedbacks = Array.isArray(candidate.serviceFeedbacks)
    ? candidate.serviceFeedbacks
    : INITIAL_SERVICE_FEEDBACKS;

  return {
    version: STORE_VERSION,
    serviceRequests: candidate.serviceRequests,
    washRequests,
    usedCars,
    spareParts,
    enquiries,
    notifications,
    activityLogs,
    whatsappLogs,
    workshopSettings,
    staffUsers,
    thirdPartyOrders,
    serviceFeedbacks,
  };
}

function loadStoreFromStorage(): AppStoreState {
  if (typeof window === "undefined") return INITIAL_STORE_STATE;
  try {
    const raw = window.localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) return INITIAL_STORE_STATE;
    const parsed: unknown = JSON.parse(raw);
    return normalizeStoredState(parsed) ?? INITIAL_STORE_STATE;
  } catch {
    return INITIAL_STORE_STATE;
  }
}

function saveStoreToStorage(state: AppStoreState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppStoreState>(INITIAL_STORE_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const loaded = loadStoreFromStorage();
    const frame = requestAnimationFrame(() => {
      setState(loaded);
      setIsHydrated(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const createServiceBooking = useCallback(
    (payload: CreateServiceBookingRequest): CreateServiceBookingResult => {
      const normalizedMobile = normalizeIndianMobile(payload.whatsappNumber);
      const normalizedCar = payload.carModel.trim().toLowerCase();
      const sortedServices = [...payload.servicesRequired].sort().join("|");
      const nowMs = Date.now();
      const duplicateWindowMs = 5 * 60 * 1000;

      // Duplicate submission protection
      const duplicate = state.serviceRequests.find((existing) => {
        const existingServices = [...existing.servicesRequired].sort().join("|");
        const createdMs = new Date(existing.createdAt).getTime();
        const withinWindow =
          !Number.isNaN(createdMs) && nowMs - createdMs < duplicateWindowMs;

        return (
          existing.status === ServiceStatus.REGISTERED &&
          withinWindow &&
          normalizeIndianMobile(existing.whatsappNumber) === normalizedMobile &&
          existing.carModel.trim().toLowerCase() === normalizedCar &&
          existingServices === sortedServices
        );
      });

      if (duplicate) {
        return {
          ok: false,
          error: `A matching service request (${duplicate.trackingCode}) was already submitted moments ago.`,
        };
      }

      const existingCodes = [
        ...state.serviceRequests.map((r) => r.trackingCode),
        ...state.washRequests.map((r) => r.trackingCode),
      ];
      const trackingCode = generateTrackingCode(
        TRACKING_PREFIX.SERVICE,
        existingCodes
      );
      const nowIso = new Date(nowMs).toISOString();
      const suffixId = trackingCode.toLowerCase();

      const newBooking: ServiceRequest = {
        id: `srv-${suffixId}`,
        trackingCode,
        customerId: `cust-${normalizedMobile}`,
        customerName: payload.customerName.trim(),
        whatsappNumber: normalizedMobile,
        carModel: payload.carModel.trim(),
        vehicleBrand: payload.vehicleBrand?.trim() || undefined,
        vehicleModel: payload.vehicleModel?.trim() || undefined,
        fuelType: payload.fuelType?.trim() || undefined,
        registrationNumber:
          payload.registrationNumber?.trim()
            ? normalizeRegistrationNumber(payload.registrationNumber)
            : undefined,
        kmRun:
          typeof payload.kmRun === "number" && !Number.isNaN(payload.kmRun)
            ? payload.kmRun
            : undefined,
        vehiclePhotos: payload.vehiclePhotos,
        preExistingDamages: payload.preExistingDamages,
        estimatedDeliveryAt: payload.estimatedDeliveryAt?.trim() || undefined,
        nextRecommendedServiceDate:
          payload.nextRecommendedServiceDate?.trim() || undefined,
        reportedComplaints: payload.reportedComplaints?.trim() || undefined,
        createdByRole: payload.createdByRole ?? "CUSTOMER",
        servicesRequired: payload.servicesRequired,
        serviceItems: payload.servicesRequired.map((srvName, idx) => ({
          id: `srv-task-${suffixId}-${idx}`,
          name: srvName,
          status: "Pending",
          quantity: 1,
          unit: "Job",
          partsUsed: [],
          cost: 0,
        })),
        deliveryStatus: "Pending",
        notes: payload.notes?.trim() || undefined,
        whatsappConsent: payload.whatsappConsent,
        status: ServiceStatus.REGISTERED,
        statusHistory: [
          {
            id: `log-${suffixId}-1`,
            trackingCode,
            status: ServiceStatus.REGISTERED,
            remarks:
              payload.createdByRole === "ADMIN_WALK_IN"
                ? "Walk-in / Phone Job Card registered by Admin."
                : "Service booking registered via Customer Portal.",
            updatedBy:
              payload.createdByRole === "ADMIN_WALK_IN"
                ? "Rini Admin"
                : "Customer Portal",
            timestamp: nowIso,
          },
        ],
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const whatsappPreview = buildRegistrationWhatsAppPreview({
        customerName: newBooking.customerName,
        moduleLabel: "service",
        carModel: newBooking.carModel,
        trackingCode: newBooking.trackingCode,
      });

      const newNotification: AdminNotification = {
        id: `notif-${suffixId}`,
        type:
          payload.createdByRole === "ADMIN_WALK_IN"
            ? NotificationType.WALK_IN_SERVICE
            : NotificationType.SERVICE_BOOKING,
        customerName: newBooking.customerName,
        carModel: newBooking.carModel,
        trackingCode: newBooking.trackingCode,
        recordId: newBooking.id,
        recordType: "SERVICE",
        targetRoute: "/admin/services",
        read: false,
        createdAt: nowIso,
      };

      const newActivity: AdminActivityLog = {
        id: `act-${suffixId}`,
        actorName: newBooking.customerName,
        actorRole: "Customer Portal",
        action: "Service Registered",
        module: "SERVICE",
        targetId: newBooking.trackingCode,
        details: `New service booking ${newBooking.trackingCode} for ${newBooking.carModel}.`,
        timestamp: nowIso,
      };

      const newWaLog: WhatsAppMessageLog = {
        id: `wa-${suffixId}`,
        trackingCode: newBooking.trackingCode,
        recipientName: newBooking.customerName,
        recipientNumber: newBooking.whatsappNumber,
        trigger: "Registration confirmed",
        messageBody: whatsappPreview,
        deliveryStatus: WhatsAppDeliveryStatus.PREVIEWED,
        sentAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        serviceRequests: [newBooking, ...state.serviceRequests],
        notifications: [newNotification, ...state.notifications],
        activityLogs: [newActivity, ...state.activityLogs],
        whatsappLogs: [newWaLog, ...state.whatsappLogs],
      };

      setState(nextState);
      saveStoreToStorage(nextState);

      return {
        ok: true,
        booking: newBooking,
        whatsappPreview,
      };
    },
    [state]
  );

  const updateServiceRequest = useCallback(
    (params: {
      trackingCode: string;
      newStatus: ServiceStatus;
      adminName: string;
      adminRole: UserRole;
      adminRemarks?: string;
      estimatedCompletionTime?: string;
      estimatedCost?: number;
      overrideReason?: string;
    }): UpdateServiceRequestResult => {
      const target = state.serviceRequests.find(
        (r) => r.trackingCode === params.trackingCode
      );
      if (!target) {
        return { ok: false, error: "Service booking not found." };
      }

      if (
        target.status === ServiceStatus.CANCELLED &&
        params.newStatus !== ServiceStatus.CANCELLED
      ) {
        return {
          ok: false,
          error: "Cancelled service requests cannot transition to another status.",
        };
      }

      if (
        params.estimatedCost !== undefined &&
        (Number.isNaN(params.estimatedCost) || params.estimatedCost < 0)
      ) {
        return { ok: false, error: "Estimated cost must be a valid amount." };
      }

      const trimmedRemarks = params.adminRemarks?.trim() || undefined;
      const trimmedEta = params.estimatedCompletionTime?.trim() || undefined;
      const trimmedOverride = params.overrideReason?.trim() || undefined;
      const statusChanged = params.newStatus !== target.status;

      if (
        statusChanged &&
        params.newStatus === ServiceStatus.READY_FOR_DELIVERY
      ) {
        const items = getNormalizedServiceItems(target);
        const unfinished = items.filter((i) => i.status !== "Completed");
        if (unfinished.length > 0 && !trimmedOverride) {
          return {
            ok: false,
            error: `Cannot mark Ready for Delivery: ${unfinished.length} service(s) are still pending or in progress. Provide an Admin Override Reason if required.`,
          };
        }
      }

      if (
        !statusChanged &&
        trimmedRemarks === target.adminRemarks &&
        trimmedEta === target.estimatedCompletionTime &&
        params.estimatedCost === target.estimatedCost
      ) {
        return { ok: false, error: "No changes detected." };
      }

      const nowIso = new Date().toISOString();
      const historyRemark = trimmedOverride
        ? `${trimmedRemarks ? `${trimmedRemarks} • ` : ""}Override Reason: ${trimmedOverride}`
        : trimmedRemarks;

      const nextHistory: StatusLogEntry[] = statusChanged
        ? [
            ...target.statusHistory,
            {
              id: `log-${target.trackingCode.toLowerCase()}-${Date.now().toString(36)}`,
              trackingCode: target.trackingCode,
              status: params.newStatus,
              remarks: historyRemark,
              updatedBy: params.adminName,
              timestamp: nowIso,
            },
          ]
        : target.statusHistory;

      const becomingCompleted =
        statusChanged &&
        (params.newStatus === ServiceStatus.COMPLETED ||
          params.newStatus === ServiceStatus.DELIVERED);
      const completedAt = becomingCompleted
        ? target.completedAt ?? nowIso
        : target.completedAt;
      const deliveredAt =
        statusChanged && params.newStatus === ServiceStatus.DELIVERED
          ? nowIso
          : target.deliveredAt;
      const deliveryStatus =
        params.newStatus === ServiceStatus.DELIVERED
          ? "Delivered"
          : params.newStatus === ServiceStatus.READY_FOR_DELIVERY
            ? "Ready for Delivery"
            : target.deliveryStatus ?? "Pending";

      const feedbackToken = becomingCompleted
        ? target.feedbackToken ?? generateFeedbackToken(target.trackingCode)
        : target.feedbackToken;
      const feedbackRequestedAt = becomingCompleted
        ? new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
        : target.feedbackRequestedAt;

      const updatedBooking: ServiceRequest = {
        ...target,
        status: params.newStatus,
        adminRemarks: trimmedRemarks,
        estimatedCompletionTime: trimmedEta,
        estimatedCost: params.estimatedCost,
        deliveryStatus,
        deliveredAt,
        completedAt,
        feedbackToken,
        feedbackRequestedAt,
        statusHistory: nextHistory,
        updatedAt: nowIso,
      };

      const newActivity: AdminActivityLog = {
        id: `act-${target.trackingCode.toLowerCase()}-${Date.now().toString(36)}`,
        actorName: params.adminName,
        actorRole: params.adminRole,
        action: trimmedOverride
          ? "Service Status Override"
          : statusChanged
            ? "Service Status Updated"
            : "Service Details Updated",
        module: "SERVICE",
        targetId: target.trackingCode,
        details: trimmedOverride
          ? `Override ${target.trackingCode} to ${params.newStatus}. Reason: ${trimmedOverride}`
          : statusChanged
            ? `Updated ${target.trackingCode} from ${target.status} to ${params.newStatus}.`
            : `Updated remarks/estimates for ${target.trackingCode}.`,
        timestamp: nowIso,
      };

      let whatsappPreview: string | undefined;
      let nextWaLogs = state.whatsappLogs;

      if (statusChanged) {
        const itemsForMsg = getNormalizedServiceItems(updatedBooking);
        whatsappPreview =
          params.newStatus === ServiceStatus.READY_FOR_DELIVERY
            ? buildReadyForDeliveryWhatsAppPreview({
                customerName: updatedBooking.customerName,
                trackingCode: updatedBooking.trackingCode,
                carModel: updatedBooking.carModel,
                registrationNumber: updatedBooking.registrationNumber,
                completedServices: itemsForMsg
                  .filter((i) => i.status === "Completed")
                  .map((i) => i.name),
                nextRecommendedServiceDate:
                  updatedBooking.nextRecommendedServiceDate,
              })
            : buildStatusUpdateWhatsAppPreview({
                carModel: target.carModel,
                trackingCode: target.trackingCode,
                status: params.newStatus,
                remarks: trimmedRemarks,
              });

        if (target.whatsappConsent) {
          const waLog: WhatsAppMessageLog = {
            id: `wa-${target.trackingCode.toLowerCase()}-${Date.now().toString(36)}`,
            trackingCode: target.trackingCode,
            recipientName: target.customerName,
            recipientNumber: target.whatsappNumber,
            trigger: `Status updated: ${params.newStatus}`,
            messageBody: whatsappPreview,
            deliveryStatus: WhatsAppDeliveryStatus.PREVIEWED,
            sentAt: nowIso,
          };
          nextWaLogs = [waLog, ...state.whatsappLogs];
        }
      }

      const nextState: AppStoreState = {
        ...state,
        serviceRequests: state.serviceRequests.map((r) =>
          r.trackingCode === target.trackingCode ? updatedBooking : r
        ),
        activityLogs: [newActivity, ...state.activityLogs],
        whatsappLogs: nextWaLogs,
      };

      setState(nextState);
      saveStoreToStorage(nextState);

      return {
        ok: true,
        updated: updatedBooking,
        whatsappPreview,
        statusChanged,
      };
    },
    [state]
  );

  const createWashBooking = useCallback(
    async (payload: CreateWashBookingRequest): Promise<CreateWashBookingResult> => {
      try {
        const response = await fetch("/api/washes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const responseData = await response.json();

        if (!response.ok || !responseData.ok || !responseData.booking) {
          return {
            ok: false,
            error: responseData.error ?? "Unable to create wash booking.",
          };
        }

        const saved = responseData.booking;
        const row = saved.booking;

        const nowIso = new Date().toISOString();
        const suffixId = String(row.trackingCode).toLowerCase();
        const isAdminWalkIn = row.createdByRole === "ADMIN_WALK_IN";

        const newBooking: WashRequest = {
          id: row.id,
          trackingCode: row.trackingCode,
          customerId: row.customerId,
          customerName: row.customerName,
          whatsappNumber: row.whatsappNumber,
          carModel: row.carModel,
          vehicleBrand: row.vehicleBrand ?? undefined,
          vehicleModel: row.vehicleModel ?? undefined,
          fuelType: row.fuelType ?? undefined,
          registrationNumber: row.registrationNumber ?? undefined,
          kmRun: row.kmRun ?? undefined,
          preExistingDamages: (saved.damages ?? []).map((damage: {
            id: string;
            area: PreExistingDamageEntry["area"];
            description: string;
            photoUrl?: string | null;
          }) => ({
            id: damage.id,
            area: damage.area,
            description: damage.description,
            photoUrl: damage.photoUrl ?? undefined,
          })),
          estimatedCost:
            row.estimatedCost === null || row.estimatedCost === undefined
              ? undefined
              : Number(row.estimatedCost),
          createdByRole: row.createdByRole,
          washPackage: row.washPackage,
          notes: row.notes ?? undefined,
          whatsappConsent: row.whatsappConsent,
          status: row.status as WashStatus,
          adminRemarks: row.adminRemarks ?? undefined,
          statusHistory: (saved.statusHistory ?? []).map((log: {
            id: string;
            trackingCode: string;
            status: string;
            remarks?: string | null;
            updatedBy: string;
            timestamp: string;
          }) => ({
            id: log.id,
            trackingCode: log.trackingCode,
            status: log.status as WashStatus,
            remarks: log.remarks ?? undefined,
            updatedBy: log.updatedBy,
            timestamp: log.timestamp,
          })),
          createdAt: new Date(row.createdAt).toISOString(),
          updatedAt: new Date(row.updatedAt).toISOString(),
          invoiceHistory: [],
        };

        const whatsappPreview = buildRegistrationWhatsAppPreview({
          customerName: newBooking.customerName,
          moduleLabel: "wash",
          carModel: isAdminWalkIn
            ? `${newBooking.carModel} (${newBooking.washPackage})`
            : newBooking.carModel,
          trackingCode: newBooking.trackingCode,
        });

        const newNotification: AdminNotification = {
          id: `notif-${suffixId}`,
          type: isAdminWalkIn
            ? NotificationType.WALK_IN_WASH
            : NotificationType.WASH_BOOKING,
          customerName: newBooking.customerName,
          carModel: newBooking.carModel,
          trackingCode: newBooking.trackingCode,
          recordId: newBooking.id,
          recordType: "WASH",
          targetRoute: "/admin/washes",
          read: false,
          createdAt: nowIso,
        };

        const newActivity: AdminActivityLog = {
          id: `act-${suffixId}`,
          actorName: newBooking.customerName,
          actorRole: isAdminWalkIn ? UserRole.ADMIN_STAFF : "Customer Portal",
          action: isAdminWalkIn ? "Walk-In Wash Registered" : "Wash Registered",
          module: "WASH",
          targetId: newBooking.trackingCode,
          details: `New ${newBooking.washPackage} booking ${newBooking.trackingCode} for ${newBooking.carModel}.`,
          timestamp: nowIso,
        };

        const newWaLog: WhatsAppMessageLog = {
          id: `wa-${suffixId}`,
          trackingCode: newBooking.trackingCode,
          recipientName: newBooking.customerName,
          recipientNumber: newBooking.whatsappNumber,
          trigger: "Registration confirmed",
          messageBody: whatsappPreview,
          deliveryStatus: WhatsAppDeliveryStatus.PREVIEWED,
          sentAt: nowIso,
        };

        const nextState: AppStoreState = {
          ...state,
          washRequests: [
            newBooking,
            ...state.washRequests.filter(
              (booking) => booking.trackingCode !== newBooking.trackingCode
            ),
          ],
          notifications: [newNotification, ...state.notifications],
          activityLogs: [newActivity, ...state.activityLogs],
          whatsappLogs: [newWaLog, ...state.whatsappLogs],
        };

        setState(nextState);
        saveStoreToStorage(nextState);

        return {
          ok: true,
          booking: newBooking,
          whatsappPreview,
        };
      } catch (error) {
        console.error("Wash booking request failed:", error);
        return {
          ok: false,
          error: "Unable to connect to the booking server. Please try again.",
        };
      }
    },
    [state]
  );
  const refreshWashBookings = useCallback(async (): Promise<void> => {
    try {
      const response = await fetch("/api/washes", {
        method: "GET",
        cache: "no-store",
      });

      const responseData = await response.json();

      if (
        !response.ok ||
        !responseData.ok ||
        !Array.isArray(responseData.bookings)
      ) {
        console.error("Unable to retrieve wash bookings:", responseData.error);
        return;
      }

      setState((currentState) => {
        const mappedBookings: WashRequest[] = responseData.bookings.map(
          (saved: any) => {
            const row = saved.booking;

            const existing = currentState.washRequests.find(
              (item) => item.trackingCode === row.trackingCode
            );

            return {
              id: row.id,
              trackingCode: row.trackingCode,
              customerId: row.customerId,
              customerName: row.customerName,
              whatsappNumber: row.whatsappNumber,
              carModel: row.carModel,
              vehicleBrand: row.vehicleBrand ?? undefined,
              vehicleModel: row.vehicleModel ?? undefined,
              fuelType: row.fuelType ?? undefined,
              registrationNumber: row.registrationNumber ?? undefined,
              kmRun: row.kmRun ?? undefined,

              preExistingDamages: (saved.damages ?? []).map(
                (damage: any) => ({
                  id: damage.id,
                  area: damage.area,
                  description: damage.description,
                  photoUrl: damage.photoUrl ?? undefined,
                })
              ),

              estimatedCost:
                row.estimatedCost === null ||
                row.estimatedCost === undefined
                  ? undefined
                  : Number(row.estimatedCost),

              billing: existing?.billing,
              invoiceHistory: existing?.invoiceHistory ?? [],

              createdByRole: row.createdByRole,
              washPackage: row.washPackage,
              notes: row.notes ?? undefined,
              whatsappConsent: row.whatsappConsent,
              status: row.status as WashStatus,
              adminRemarks: row.adminRemarks ?? undefined,

              statusHistory: (saved.statusHistory ?? []).map(
                (log: any) => ({
                  id: log.id,
                  trackingCode: log.trackingCode,
                  status: log.status as WashStatus,
                  remarks: log.remarks ?? undefined,
                  updatedBy: log.updatedBy,
                  timestamp: new Date(log.timestamp).toISOString(),
                })
              ),

              createdAt: new Date(row.createdAt).toISOString(),
              updatedAt: new Date(row.updatedAt).toISOString(),
            };
          }
        );

        const databaseTrackingCodes = new Set(
          mappedBookings.map((booking) => booking.trackingCode)
        );

        const localOnlyBookings = currentState.washRequests.filter(
          (booking) => !databaseTrackingCodes.has(booking.trackingCode)
        );

        const nextState: AppStoreState = {
          ...currentState,
          washRequests: [...mappedBookings, ...localOnlyBookings],
        };

        saveStoreToStorage(nextState);
        return nextState;
      });
    } catch (error) {
      console.error("Wash booking refresh failed:", error);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    void refreshWashBookings();
  }, [isHydrated, refreshWashBookings]);
  const findBookingByTrackingCode = useCallback(
    (trackingCode: string, lastFourMobile?: string): TrackingLookupResult => {
      const normalizedCode = trackingCode.trim().toUpperCase();
      const trimmedLast4 = lastFourMobile?.trim() ?? "";

      const serviceMatch = state.serviceRequests.find(
        (r) => r.trackingCode.toUpperCase() === normalizedCode
      );
      if (serviceMatch) {
        if (
          trimmedLast4.length !== 4 ||
          normalizeIndianMobile(serviceMatch.whatsappNumber).slice(-4) !==
            trimmedLast4
        ) {
          return { found: false, reason: "MOBILE_MISMATCH" };
        }
        return { found: true, module: "SERVICE", record: serviceMatch };
      }

      const washMatch = state.washRequests.find(
        (r) => r.trackingCode.toUpperCase() === normalizedCode
      );
      if (washMatch) {
        if (
          trimmedLast4.length !== 4 ||
          normalizeIndianMobile(washMatch.whatsappNumber).slice(-4) !==
            trimmedLast4
        ) {
          return { found: false, reason: "MOBILE_MISMATCH" };
        }
        return { found: true, module: "WASH", record: washMatch };
      }

      return { found: false, reason: "NOT_FOUND" };
    },
    [state.serviceRequests, state.washRequests]
  );

  const updateWashStatus = useCallback(
    async (params: {
      trackingCode: string;
      newStatus: WashStatus;
      adminName: string;
      adminRemarks?: string;
      vehicleBrand?: string;
      vehicleModel?: string;
      fuelType?: string;
      registrationNumber?: string;
      kmRun?: number;
      preExistingDamages?: PreExistingDamageEntry[];
    }): Promise<{ ok: boolean; error?: string }> => {
      try {
        const response = await fetch(
          `/api/washes/${encodeURIComponent(params.trackingCode)}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(params),
          }
        );

        const result = await response.json();

        if (!response.ok || !result.ok) {
          return {
            ok: false,
            error: result.error ?? "Unable to update wash booking.",
          };
        }

        await refreshWashBookings();

        return { ok: true };
      } catch (error) {
        console.error("Wash status update failed:", error);

        return {
          ok: false,
          error: "Unable to connect to the server. Please try again.",
        };
      }
    },
    [refreshWashBookings]
  );

  const deleteWashBooking = useCallback(
    (trackingCode: string) => {
      const nextState: AppStoreState = {
        ...state,
        washRequests: state.washRequests.filter(
          (w) => w.trackingCode !== trackingCode
        ),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const addUsedCar = useCallback(
    (payload: Omit<UsedCar, "id" | "createdAt">): UsedCar => {
      const shortId = Date.now().toString(36);
      const slugBase = `${payload.make}-${payload.model}-${payload.year}-${shortId}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const newCar: UsedCar = {
        ...payload,
        id: `car-${shortId}`,
        slug: payload.slug ?? slugBase,
        createdAt: new Date().toISOString(),
      };

      const nextState: AppStoreState = {
        ...state,
        usedCars: [newCar, ...state.usedCars],
      };
      setState(nextState);
      saveStoreToStorage(nextState);
      return newCar;
    },
    [state]
  );

  const updateUsedCar = useCallback(
    (id: string, payload: Partial<Omit<UsedCar, "id" | "createdAt">>) => {
      const nextState: AppStoreState = {
        ...state,
        usedCars: state.usedCars.map((car) =>
          car.id === id ? { ...car, ...payload } : car
        ),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const deleteUsedCar = useCallback(
    (id: string) => {
      const nextState: AppStoreState = {
        ...state,
        usedCars: state.usedCars.filter((car) => car.id !== id),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const addSparePart = useCallback(
    (payload: Omit<SparePart, "id" | "createdAt">): SparePart => {
      const shortId = Date.now().toString(36);
      const slugBase = `${payload.name}-${shortId}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const newPart: SparePart = {
        ...payload,
        id: `part-${shortId}`,
        slug: payload.slug ?? slugBase,
        createdAt: new Date().toISOString(),
      };

      const nextState: AppStoreState = {
        ...state,
        spareParts: [newPart, ...state.spareParts],
      };
      setState(nextState);
      saveStoreToStorage(nextState);
      return newPart;
    },
    [state]
  );

  const updateSparePart = useCallback(
    (id: string, payload: Partial<Omit<SparePart, "id" | "createdAt">>) => {
      const nextState: AppStoreState = {
        ...state,
        spareParts: state.spareParts.map((part) =>
          part.id === id ? { ...part, ...payload } : part
        ),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const deleteSparePart = useCallback(
    (id: string) => {
      const nextState: AppStoreState = {
        ...state,
        spareParts: state.spareParts.filter((part) => part.id !== id),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const createEnquiry = useCallback(
    (
      payload: CreateEnquiryRequest & { targetLabel?: string }
    ): CreateEnquiryResult => {
      const normalizedMobile = normalizeIndianMobile(payload.whatsappNumber);
      const nowIso = new Date().toISOString();
      const enquiryId = `ENQ-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.random().toString(36).toUpperCase().slice(2, 4)}`;

      const newEnquiry: Enquiry = {
        id: enquiryId,
        type: payload.type,
        targetId: payload.targetId,
        targetLabel: payload.targetLabel,
        vehicleModel: payload.vehicleModel?.trim() || undefined,
        customerName: payload.customerName.trim(),
        whatsappNumber: normalizedMobile,
        message: payload.message.trim(),
        status: EnquiryStatus.NEW,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const notifType =
        payload.type === "CAR"
          ? NotificationType.CAR_ENQUIRY
          : payload.type === "PART"
            ? NotificationType.PART_ENQUIRY
            : NotificationType.GENERAL_ENQUIRY;

      const newNotification: AdminNotification = {
        id: `notif-${enquiryId.toLowerCase()}`,
        type: notifType,
        customerName: newEnquiry.customerName,
        carModel: newEnquiry.targetLabel ?? newEnquiry.vehicleModel,
        recordId: newEnquiry.id,
        recordType: "ENQUIRY",
        targetRoute: "/admin/enquiries",
        read: false,
        createdAt: nowIso,
      };

      const newActivity: AdminActivityLog = {
        id: `act-${enquiryId.toLowerCase()}`,
        actorName: newEnquiry.customerName,
        actorRole: "Customer Portal",
        action: `${payload.type} Enquiry Submitted`,
        module: "ENQUIRY",
        targetId: enquiryId,
        details: `Submitted ${payload.type.toLowerCase()} enquiry (${newEnquiry.targetLabel ?? "General"}).`,
        timestamp: nowIso,
      };

      const waPreview = buildEnquiryWhatsAppPreview({
        customerName: newEnquiry.customerName,
        enquiryType: newEnquiry.type,
        targetLabel: newEnquiry.targetLabel,
        enquiryId: newEnquiry.id,
      });

      const newWaLog: WhatsAppMessageLog = {
        id: `wa-${enquiryId.toLowerCase()}`,
        trackingCode: enquiryId,
        recipientName: newEnquiry.customerName,
        recipientNumber: newEnquiry.whatsappNumber,
        trigger: `${payload.type} enquiry acknowledgement`,
        messageBody: waPreview,
        deliveryStatus: WhatsAppDeliveryStatus.PREVIEWED,
        sentAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        enquiries: [newEnquiry, ...state.enquiries],
        notifications: [newNotification, ...state.notifications],
        activityLogs: [newActivity, ...state.activityLogs],
        whatsappLogs: [newWaLog, ...state.whatsappLogs],
      };

      setState(nextState);
      saveStoreToStorage(nextState);

      return { ok: true, enquiry: newEnquiry };
    },
    [state]
  );

  const updateEnquiryStatus = useCallback(
    (id: string, status: EnquiryStatus) => {
      const nowIso = new Date().toISOString();
      const nextState: AppStoreState = {
        ...state,
        enquiries: state.enquiries.map((enq) =>
          enq.id === id ? { ...enq, status, updatedAt: nowIso } : enq
        ),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const deleteEnquiry = useCallback(
    (id: string) => {
      const nextState: AppStoreState = {
        ...state,
        enquiries: state.enquiries.filter((enq) => enq.id !== id),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const toggleNotificationRead = useCallback(
    (id: string, read?: boolean) => {
      const nextState: AppStoreState = {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: read ?? !n.read } : n
        ),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const markAllNotificationsRead = useCallback(() => {
    const nextState: AppStoreState = {
      ...state,
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    };
    setState(nextState);
    saveStoreToStorage(nextState);
  }, [state]);

  const deleteNotification = useCallback(
    (id: string) => {
      const nextState: AppStoreState = {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== id),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const clearAllNotifications = useCallback(() => {
    const nextState: AppStoreState = {
      ...state,
      notifications: [],
    };
    setState(nextState);
    saveStoreToStorage(nextState);
  }, [state]);

  const addStaffUser = useCallback(
    (payload: Omit<AdminUser, "id">): AdminUser => {
      const newUser: AdminUser = {
        ...payload,
        id: `staff-${Date.now().toString(36)}`,
      };
      const nextState: AppStoreState = {
        ...state,
        staffUsers: [newUser, ...state.staffUsers],
      };
      setState(nextState);
      saveStoreToStorage(nextState);
      return newUser;
    },
    [state]
  );

  const updateStaffUser = useCallback(
    (id: string, payload: Partial<Omit<AdminUser, "id">>) => {
      const nextState: AppStoreState = {
        ...state,
        staffUsers: state.staffUsers.map((u) =>
          u.id === id ? { ...u, ...payload } : u
        ),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const deleteStaffUser = useCallback(
    (id: string) => {
      const nextState: AppStoreState = {
        ...state,
        staffUsers: state.staffUsers.filter((u) => u.id !== id),
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const updateWorkshopSettings = useCallback(
    (payload: Partial<WorkshopSettings>) => {
      const nextState: AppStoreState = {
        ...state,
        workshopSettings: {
          ...state.workshopSettings,
          ...payload,
        },
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const logWhatsAppPreview = useCallback(
    (params: {
      trackingCode: string;
      recipientName?: string;
      recipientNumber: string;
      trigger: string;
      messageBody: string;
      deliveryStatus?: WhatsAppDeliveryStatus;
    }): WhatsAppMessageLog => {
      const nowIso = new Date().toISOString();
      const newLog: WhatsAppMessageLog = {
        id: `wa-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        trackingCode: params.trackingCode,
        recipientName: params.recipientName,
        recipientNumber: normalizeIndianMobile(params.recipientNumber),
        trigger: params.trigger,
        messageBody: params.messageBody,
        deliveryStatus:
          params.deliveryStatus ?? WhatsAppDeliveryStatus.PREVIEWED,
        sentAt: nowIso,
      };

      const newActivity: AdminActivityLog = {
        id: `act-wa-${Date.now().toString(36)}`,
        actorName: "Rini Demo System",
        actorRole: "Customer Portal",
        action: "WhatsApp Preview Logged",
        module: "WHATSAPP",
        targetId: params.trackingCode,
        details: `Mock WhatsApp (${params.trigger}) logged as ${newLog.deliveryStatus}.`,
        timestamp: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        whatsappLogs: [newLog, ...state.whatsappLogs],
        activityLogs: [newActivity, ...state.activityLogs],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return newLog;
    },
    [state]
  );

  const retryWhatsAppLog = useCallback(
    (logId: string) => {
      const nowIso = new Date().toISOString();
      const nextLogs = state.whatsappLogs.map((log) =>
        log.id === logId
          ? {
              ...log,
              deliveryStatus: WhatsAppDeliveryStatus.SENT,
              sentAt: nowIso,
            }
          : log
      );

      const nextState: AppStoreState = {
        ...state,
        whatsappLogs: nextLogs,
      };
      setState(nextState);
      saveStoreToStorage(nextState);
    },
    [state]
  );

  const resetDemoData = useCallback(() => {
    setState(INITIAL_STORE_STATE);
    saveStoreToStorage(INITIAL_STORE_STATE);
  }, []);

  const updateServiceJobCard = useCallback(
    (params: {
      trackingCode: string;
      adminName: string;
      adminRole: UserRole;
      vehicleBrand?: string;
      vehicleModel?: string;
      fuelType?: string;
      registrationNumber?: string;
      kmRun?: number;
      vehiclePhotos?: JobCardPhotos;
      preExistingDamages?: PreExistingDamageEntry[];
      estimatedDeliveryAt?: string;
      nextRecommendedServiceDate?: string;
      reportedComplaints?: string;
      labourCost?: number;
      partsTotal?: number;
    }) => {
      const target = state.serviceRequests.find(
        (r) => r.trackingCode === params.trackingCode
      );
      if (!target) {
        return { ok: false, error: "Service booking not found." };
      }

      const nextBrand = params.vehicleBrand?.trim() || target.vehicleBrand;
      const nextModel = params.vehicleModel?.trim() || target.vehicleModel;
      const nextCarModel =
        nextBrand && nextModel
          ? `${nextBrand} ${nextModel}`
          : target.carModel;
      const nextDelivery =
        params.estimatedDeliveryAt?.trim() || undefined;
      const deliveryChanged =
        Boolean(nextDelivery) && nextDelivery !== target.estimatedDeliveryAt;
      const nowIso = new Date().toISOString();

      const nextLabour =
        params.labourCost !== undefined ? params.labourCost : target.labourCost;
      const nextParts =
        params.partsTotal !== undefined ? params.partsTotal : target.partsTotal;
      const computedCost =
        nextLabour !== undefined || nextParts !== undefined
          ? (nextLabour ?? 0) + (nextParts ?? 0)
          : target.estimatedCost;

      const updated: ServiceRequest = {
        ...target,
        carModel: nextCarModel,
        vehicleBrand: nextBrand,
        vehicleModel: nextModel,
        fuelType:
          params.fuelType !== undefined
            ? params.fuelType.trim() || undefined
            : target.fuelType,
        registrationNumber:
          params.registrationNumber?.trim()
            ? normalizeRegistrationNumber(params.registrationNumber)
            : target.registrationNumber,
        kmRun:
          params.kmRun !== undefined && !Number.isNaN(params.kmRun)
            ? params.kmRun
            : target.kmRun,
        vehiclePhotos: params.vehiclePhotos ?? target.vehiclePhotos,
        preExistingDamages:
          params.preExistingDamages !== undefined
            ? params.preExistingDamages
            : target.preExistingDamages,
        estimatedDeliveryAt: nextDelivery,
        nextRecommendedServiceDate:
          params.nextRecommendedServiceDate !== undefined
            ? params.nextRecommendedServiceDate.trim() || undefined
            : target.nextRecommendedServiceDate,
        reportedComplaints:
          params.reportedComplaints !== undefined
            ? params.reportedComplaints.trim() || undefined
            : target.reportedComplaints,
        estimatedCompletionTime: nextDelivery
          ? new Date(nextDelivery).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : target.estimatedCompletionTime,
        labourCost: nextLabour,
        partsTotal: nextParts,
        estimatedCost: computedCost,
        updatedAt: nowIso,
      };

      let whatsappPreview: string | undefined;
      let nextWaLogs = state.whatsappLogs;
      if (deliveryChanged && nextDelivery) {
        const formattedDelivery = new Date(nextDelivery).toLocaleString(
          "en-IN",
          { dateStyle: "medium", timeStyle: "short" }
        );
        whatsappPreview = buildDeliveryEstimateWhatsAppPreview({
          customerName: target.customerName,
          trackingCode: target.trackingCode,
          carModel: nextCarModel,
          estimatedDelivery: formattedDelivery,
        });
        nextWaLogs = [
          {
            id: `wa-del-${Date.now().toString(36)}`,
            trackingCode: target.trackingCode,
            recipientName: target.customerName,
            recipientNumber: target.whatsappNumber,
            trigger: "Estimated Delivery Updated",
            messageBody: whatsappPreview,
            deliveryStatus: WhatsAppDeliveryStatus.PREVIEWED,
            sentAt: nowIso,
          },
          ...state.whatsappLogs,
        ];
      }

      const newActivity: AdminActivityLog = {
        id: `act-jc-${Date.now().toString(36)}`,
        actorName: params.adminName,
        actorRole: params.adminRole,
        action: deliveryChanged
          ? "Estimated Delivery Updated"
          : "Job Card Updated",
        module: "SERVICE",
        targetId: target.trackingCode,
        details: deliveryChanged
          ? `Updated estimated delivery for ${target.trackingCode}.`
          : `Updated Job Card & billing details for ${target.trackingCode}.`,
        timestamp: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        serviceRequests: state.serviceRequests.map((r) =>
          r.trackingCode === target.trackingCode ? updated : r
        ),
        whatsappLogs: nextWaLogs,
        activityLogs: [newActivity, ...state.activityLogs],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true, updated, deliveryChanged, whatsappPreview };
    },
    [state]
  );

  const submitServiceFeedback = useCallback(
    (params: {
      token: string;
      rating: 1 | 2 | 3 | 4 | 5;
      comment: string;
    }) => {
      const cleanToken = params.token.trim().toUpperCase();
      if (!cleanToken) {
        return { ok: false, error: "Feedback token is required." };
      }

      const alreadySubmitted = state.serviceFeedbacks.some(
        (f) => f.token.toUpperCase() === cleanToken
      );
      if (alreadySubmitted) {
        return {
          ok: false,
          error:
            "Feedback has already been submitted with this one-time demo token.",
        };
      }

      const matchedService = state.serviceRequests.find(
        (r) => r.feedbackToken?.toUpperCase() === cleanToken
      );
      if (!matchedService) {
        return {
          ok: false,
          error: "Invalid or unknown feedback token.",
        };
      }

      const nowIso = new Date().toISOString();
      const newFeedback: ServiceFeedback = {
        id: `fb-${Date.now().toString(36)}`,
        trackingCode: matchedService.trackingCode,
        token: cleanToken,
        customerName: matchedService.customerName,
        carModel: matchedService.carModel,
        rating: params.rating,
        comment: params.comment.trim(),
        eligibleAt:
          matchedService.feedbackRequestedAt ??
          matchedService.completedAt ??
          nowIso,
        submittedAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        serviceFeedbacks: [newFeedback, ...state.serviceFeedbacks],
        notifications: [
          {
            id: `notif-${newFeedback.id}`,
            type: NotificationType.FEEDBACK,
            customerName: newFeedback.customerName,
            carModel: newFeedback.carModel,
            trackingCode: newFeedback.trackingCode,
            recordId: newFeedback.id,
            recordType: "FEEDBACK",
            targetRoute: "/admin/services",
            read: false,
            createdAt: nowIso,
          },
          ...state.notifications,
        ],
      };
      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true, feedback: newFeedback };
    },
    [state]
  );

  const createThirdPartyOrder = useCallback(
    (params: {
      partName: string;
      supplierName: string;
      productPrice: number;
      transportCost: number;
      status: ThirdPartyOrderStatus;
      linkedTrackingCode?: string;
      customerName?: string;
      whatsappNumber?: string;
      notes?: string;
      adminName: string;
    }) => {
      const nowIso = new Date().toISOString();
      const totalPrice = params.productPrice + params.transportCost;
      const orderCode = `TP-${Date.now().toString().slice(-6)}`;
      const newOrder: ThirdPartyOrder = {
        id: `tp-${Date.now().toString(36)}`,
        orderCode,
        partName: params.partName.trim(),
        supplierName: params.supplierName.trim(),
        productPrice: params.productPrice,
        transportCost: params.transportCost,
        totalPrice,
        status: params.status,
        linkedTrackingCode: params.linkedTrackingCode?.trim() || undefined,
        customerName: params.customerName?.trim() || "Valued Customer",
        whatsappNumber: params.whatsappNumber
          ? normalizeIndianMobile(params.whatsappNumber)
          : undefined,
        notes: params.notes?.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const whatsappPreview = buildThirdPartyOrderWhatsAppPreview({
        customerName: newOrder.customerName || "Valued Customer",
        orderCode: newOrder.orderCode,
        partName: newOrder.partName,
        status: newOrder.status,
        totalPrice: newOrder.totalPrice,
      });

      const nextState: AppStoreState = {
        ...state,
        thirdPartyOrders: [newOrder, ...state.thirdPartyOrders],
        notifications: [
          {
            id: `notif-${newOrder.id}`,
            type: NotificationType.THIRD_PARTY_ORDER,
            customerName: newOrder.customerName || newOrder.supplierName,
            carModel: newOrder.partName,
            trackingCode: newOrder.orderCode,
            recordId: newOrder.id,
            recordType: "THIRD_PARTY_ORDER",
            targetRoute: "/admin/parts",
            read: false,
            createdAt: nowIso,
          },
          ...state.notifications,
        ],
        activityLogs: [
          {
            id: `act-tp-${Date.now().toString(36)}`,
            actorName: params.adminName,
            actorRole: UserRole.SUPER_ADMIN,
            action: "Third-Party Spare Order Created",
            module: "PART",
            targetId: orderCode,
            details: `${newOrder.partName} (${newOrder.status}) — Total ₹${totalPrice}.`,
            timestamp: nowIso,
          },
          ...state.activityLogs,
        ],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true, order: newOrder, whatsappPreview };
    },
    [state]
  );

  const updateThirdPartyOrderStatus = useCallback(
    (params: {
      orderId: string;
      status: ThirdPartyOrderStatus;
      adminName: string;
    }) => {
      const target = state.thirdPartyOrders.find((o) => o.id === params.orderId);
      if (!target) return { ok: false };

      const nowIso = new Date().toISOString();
      const updated: ThirdPartyOrder = {
        ...target,
        status: params.status,
        updatedAt: nowIso,
      };

      const whatsappPreview = buildThirdPartyOrderWhatsAppPreview({
        customerName: updated.customerName || "Valued Customer",
        orderCode: updated.orderCode,
        partName: updated.partName,
        status: updated.status,
        totalPrice: updated.totalPrice,
      });

      const nextState: AppStoreState = {
        ...state,
        thirdPartyOrders: state.thirdPartyOrders.map((o) =>
          o.id === params.orderId ? updated : o
        ),
        whatsappLogs: updated.whatsappNumber
          ? [
              {
                id: `wa-tp-${Date.now().toString(36)}`,
                trackingCode: updated.orderCode,
                recipientName: updated.customerName,
                recipientNumber: updated.whatsappNumber,
                trigger: `Third-Party Order ${updated.status}`,
                messageBody: whatsappPreview,
                deliveryStatus: WhatsAppDeliveryStatus.PREVIEWED,
                sentAt: nowIso,
              },
              ...state.whatsappLogs,
            ]
          : state.whatsappLogs,
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true, order: updated, whatsappPreview };
    },
    [state]
  );

  const updateThirdPartyOrder = useCallback(
    (params: {
      orderId: string;
      partName: string;
      supplierName: string;
      productPrice: number;
      transportCost: number;
      status: ThirdPartyOrderStatus;
      linkedTrackingCode?: string;
      customerName?: string;
      whatsappNumber?: string;
      notes?: string;
      adminName: string;
    }) => {
      const target = state.thirdPartyOrders.find((o) => o.id === params.orderId);
      if (!target) return { ok: false };

      const nowIso = new Date().toISOString();
      const totalPrice = params.productPrice + params.transportCost;
      const updated: ThirdPartyOrder = {
        ...target,
        partName: params.partName.trim(),
        supplierName: params.supplierName.trim(),
        productPrice: params.productPrice,
        transportCost: params.transportCost,
        totalPrice,
        status: params.status,
        linkedTrackingCode: params.linkedTrackingCode?.trim() || undefined,
        customerName: params.customerName?.trim() || target.customerName,
        whatsappNumber: params.whatsappNumber
          ? normalizeIndianMobile(params.whatsappNumber)
          : target.whatsappNumber,
        notes: params.notes?.trim() || undefined,
        updatedAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        thirdPartyOrders: state.thirdPartyOrders.map((o) =>
          o.id === params.orderId ? updated : o
        ),
        activityLogs: [
          {
            id: `act-tp-edit-${Date.now().toString(36)}`,
            actorName: params.adminName,
            actorRole: UserRole.SUPER_ADMIN,
            action: "Third-Party Spare Order Updated",
            module: "PART",
            targetId: updated.orderCode,
            details: `Updated ${updated.orderCode} (${updated.partName}) — Total ₹${totalPrice}.`,
            timestamp: nowIso,
          },
          ...state.activityLogs,
        ],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true, order: updated };
    },
    [state]
  );

  const updateJobCardServiceItem = useCallback(
    (params: {
      trackingCode: string;
      itemId: string;
      updates: Partial<Omit<ServiceTaskItem, "id">>;
      adminName: string;
      adminRole: UserRole;
    }) => {
      const target = state.serviceRequests.find(
        (r) => r.trackingCode === params.trackingCode
      );
      if (!target) {
        return { ok: false, error: "Job card not found." };
      }

      const nowIso = new Date().toISOString();
      const currentItems = getNormalizedServiceItems(target);
      const nextItems = currentItems.map((item) => {
        if (item.id !== params.itemId) return item;
        const nextStatus = params.updates.status ?? item.status;
        const nextCompletedAt =
          nextStatus === "Completed"
            ? params.updates.completedAt ?? item.completedAt ?? nowIso
            : undefined;
        return {
          ...item,
          ...params.updates,
          status: nextStatus,
          completedAt: nextCompletedAt,
        };
      });

      const allCompleted =
        nextItems.length > 0 &&
        nextItems.every((i) => i.status === "Completed");
      const anyInProgress = nextItems.some((i) => i.status === "In Progress");

      let nextJobStatus = target.status;
      let nextDeliveryStatus = target.deliveryStatus ?? "Pending";
      let readyForDeliveryPreview: string | undefined;
      const nextHistory = [...target.statusHistory];

      if (
        allCompleted &&
        target.status !== ServiceStatus.DELIVERED &&
        target.status !== ServiceStatus.COMPLETED &&
        target.status !== ServiceStatus.READY_FOR_DELIVERY
      ) {
        nextJobStatus = ServiceStatus.READY_FOR_DELIVERY;
        nextDeliveryStatus = "Ready for Delivery";
        nextHistory.push({
          id: `log-${target.trackingCode.toLowerCase()}-${Date.now().toString(36)}`,
          trackingCode: target.trackingCode,
          status: ServiceStatus.READY_FOR_DELIVERY,
          remarks: "All requested service items completed.",
          updatedBy: params.adminName,
          timestamp: nowIso,
        });
        readyForDeliveryPreview = buildReadyForDeliveryWhatsAppPreview({
          customerName: target.customerName,
          trackingCode: target.trackingCode,
          carModel: target.carModel,
          registrationNumber: target.registrationNumber,
          completedServices: nextItems.map((i) => i.name),
          nextRecommendedServiceDate: target.nextRecommendedServiceDate,
        });
      } else if (
        !allCompleted &&
        target.status === ServiceStatus.READY_FOR_DELIVERY
      ) {
        nextJobStatus = ServiceStatus.IN_PROGRESS;
        nextDeliveryStatus = "Pending";
      } else if (
        anyInProgress &&
        (target.status === ServiceStatus.REGISTERED ||
          target.status === ServiceStatus.VEHICLE_RECEIVED ||
          target.status === ServiceStatus.INSPECTION)
      ) {
        nextJobStatus = ServiceStatus.IN_PROGRESS;
      }

      const updated: ServiceRequest = {
        ...target,
        serviceItems: nextItems,
        status: nextJobStatus,
        deliveryStatus: nextDeliveryStatus,
        statusHistory: nextHistory,
        updatedAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        serviceRequests: state.serviceRequests.map((r) =>
          r.trackingCode === target.trackingCode ? updated : r
        ),
        activityLogs: [
          {
            id: `act-task-${Date.now().toString(36)}`,
            actorName: params.adminName,
            actorRole: params.adminRole,
            action: "Job Card Service Item Updated",
            module: "SERVICE",
            targetId: target.trackingCode,
            details: `Updated service item on ${target.trackingCode}${readyForDeliveryPreview ? " — Auto-marked Ready for Delivery." : "."}`,
            timestamp: nowIso,
          },
          ...state.activityLogs,
        ],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true, updated, readyForDeliveryPreview };
    },
    [state]
  );

  const markAllJobCardServicesCompleted = useCallback(
    (params: {
      trackingCode: string;
      adminName: string;
      adminRole: UserRole;
    }) => {
      const target = state.serviceRequests.find(
        (r) => r.trackingCode === params.trackingCode
      );
      if (!target) return { ok: false, error: "Job card not found." };

      const nowIso = new Date().toISOString();
      const currentItems = getNormalizedServiceItems(target);
      const nextItems = currentItems.map((item) =>
        item.status === "Completed"
          ? item
          : {
              ...item,
              status: "Completed" as const,
              completedAt: item.completedAt ?? nowIso,
            }
      );

      const shouldAutoReady =
        target.status !== ServiceStatus.DELIVERED &&
        target.status !== ServiceStatus.COMPLETED &&
        target.status !== ServiceStatus.READY_FOR_DELIVERY;

      const nextStatus = shouldAutoReady
        ? ServiceStatus.READY_FOR_DELIVERY
        : target.status;
      const nextDeliveryStatus = shouldAutoReady
        ? ("Ready for Delivery" as const)
        : target.deliveryStatus;

      const nextHistory = shouldAutoReady
        ? [
            ...target.statusHistory,
            {
              id: `log-${target.trackingCode.toLowerCase()}-${Date.now().toString(36)}`,
              trackingCode: target.trackingCode,
              status: ServiceStatus.READY_FOR_DELIVERY,
              remarks: "All remaining service items marked as Completed.",
              updatedBy: params.adminName,
              timestamp: nowIso,
            },
          ]
        : target.statusHistory;

      const readyForDeliveryPreview = buildReadyForDeliveryWhatsAppPreview({
        customerName: target.customerName,
        trackingCode: target.trackingCode,
        carModel: target.carModel,
        registrationNumber: target.registrationNumber,
        completedServices: nextItems.map((i) => i.name),
        nextRecommendedServiceDate: target.nextRecommendedServiceDate,
      });

      const updated: ServiceRequest = {
        ...target,
        serviceItems: nextItems,
        status: nextStatus,
        deliveryStatus: nextDeliveryStatus,
        statusHistory: nextHistory,
        updatedAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        serviceRequests: state.serviceRequests.map((r) =>
          r.trackingCode === target.trackingCode ? updated : r
        ),
        activityLogs: [
          {
            id: `act-markall-${Date.now().toString(36)}`,
            actorName: params.adminName,
            actorRole: params.adminRole,
            action: "All Services Marked Completed",
            module: "SERVICE",
            targetId: target.trackingCode,
            details: `Completed all unfinished service items on ${target.trackingCode} — Ready for Delivery.`,
            timestamp: nowIso,
          },
          ...state.activityLogs,
        ],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true, updated, readyForDeliveryPreview };
    },
    [state]
  );

  const markJobCardDelivered = useCallback(
    (params: {
      trackingCode: string;
      adminName: string;
      adminRole: UserRole;
    }) => {
      const target = state.serviceRequests.find(
        (r) => r.trackingCode === params.trackingCode
      );
      if (!target) return { ok: false, error: "Job card not found." };

      const nowIso = new Date().toISOString();
      const updated: ServiceRequest = {
        ...target,
        status: ServiceStatus.DELIVERED,
        deliveryStatus: "Delivered",
        deliveredAt: nowIso,
        completedAt: target.completedAt ?? nowIso,
        feedbackToken:
          target.feedbackToken ?? generateFeedbackToken(target.trackingCode),
        feedbackRequestedAt:
          target.feedbackRequestedAt ??
          new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        statusHistory: [
          ...target.statusHistory,
          {
            id: `log-${target.trackingCode.toLowerCase()}-${Date.now().toString(36)}`,
            trackingCode: target.trackingCode,
            status: ServiceStatus.DELIVERED,
            remarks: "Vehicle delivered to customer. Service history preserved.",
            updatedBy: params.adminName,
            timestamp: nowIso,
          },
        ],
        updatedAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        serviceRequests: state.serviceRequests.map((r) =>
          r.trackingCode === target.trackingCode ? updated : r
        ),
        activityLogs: [
          {
            id: `act-del-${Date.now().toString(36)}`,
            actorName: params.adminName,
            actorRole: params.adminRole,
            action: "Job Card Delivered",
            module: "SERVICE",
            targetId: target.trackingCode,
            details: `Marked ${target.trackingCode} (${target.registrationNumber ?? target.carModel}) as Delivered.`,
            timestamp: nowIso,
          },
          ...state.activityLogs,
        ],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true, updated };
    },
    [state]
  );

  const saveServiceBilling = useCallback(
    (params: {
      trackingCode: string;
      billing: ServiceBillingData;
      adminName: string;
    }): { ok: boolean; error?: string } => {
      const target = state.serviceRequests.find(
        (r) => r.trackingCode === params.trackingCode
      );
      if (!target) return { ok: false, error: "Service booking not found." };

      const nowIso = new Date().toISOString();
      const partsSum = params.billing.spareParts.reduce(
        (sum, p) => sum + p.quantity * p.sellingRate,
        0
      );
      const prevHistory = target.invoiceHistory ?? [];
      const nextHistory = [
        {
          id: `inv-${Date.now().toString(36)}`,
          grandTotal: params.billing.grandTotal,
          savedAt: nowIso,
          summary: `${params.billing.serviceItems.length} services, ${params.billing.spareParts.length} parts`,
        },
        ...prevHistory,
      ];

      const updated: ServiceRequest = {
        ...target,
        billing: params.billing,
        labourCost: params.billing.labourCost,
        partsTotal: partsSum,
        estimatedCost: params.billing.grandTotal,
        invoiceHistory: nextHistory,
        updatedAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        serviceRequests: state.serviceRequests.map((r) =>
          r.trackingCode === target.trackingCode ? updated : r
        ),
        notifications: [
          {
            id: `notif-sbill-${Date.now().toString(36)}`,
            type: NotificationType.BILLING_UPDATE,
            customerName: target.customerName,
            carModel: target.carModel,
            trackingCode: target.trackingCode,
            recordId: target.id,
            recordType: "BILLING_SERVICE",
            targetRoute: "/admin/all-cars",
            read: false,
            createdAt: nowIso,
          },
          ...state.notifications,
        ],
        activityLogs: [
          {
            id: `act-sbill-${Date.now().toString(36)}`,
            actorName: params.adminName,
            actorRole: UserRole.ADMIN_STAFF,
            action: "Service Bill Updated",
            module: "SERVICE",
            targetId: target.trackingCode,
            details: `Saved editable service invoice for ${target.trackingCode} — Grand Total ₹${params.billing.grandTotal}.`,
            timestamp: nowIso,
          },
          ...state.activityLogs,
        ],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true };
    },
    [state]
  );

  const saveWashBilling = useCallback(
    (params: {
      trackingCode: string;
      billing: WashBillingData;
      adminName: string;
    }): { ok: boolean; error?: string } => {
      const target = state.washRequests.find(
        (w) => w.trackingCode === params.trackingCode
      );
      if (!target) return { ok: false, error: "Wash booking not found." };

      const nowIso = new Date().toISOString();
      const prevHistory = target.invoiceHistory ?? [];
      const nextHistory = [
        {
          id: `winv-${Date.now().toString(36)}`,
          grandTotal: params.billing.grandTotal,
          savedAt: nowIso,
          summary: `${params.billing.washPackage} • ${params.billing.items.length} items`,
        },
        ...prevHistory,
      ];

      const updated: WashRequest = {
        ...target,
        washPackage: params.billing.washPackage,
        billing: params.billing,
        estimatedCost: params.billing.grandTotal,
        invoiceHistory: nextHistory,
        updatedAt: nowIso,
      };

      const nextState: AppStoreState = {
        ...state,
        washRequests: state.washRequests.map((w) =>
          w.trackingCode === target.trackingCode ? updated : w
        ),
        notifications: [
          {
            id: `notif-wbill-${Date.now().toString(36)}`,
            type: NotificationType.BILLING_UPDATE,
            customerName: target.customerName,
            carModel: target.carModel,
            trackingCode: target.trackingCode,
            recordId: target.id,
            recordType: "BILLING_WASH",
            targetRoute: "/admin/all-cars",
            read: false,
            createdAt: nowIso,
          },
          ...state.notifications,
        ],
        activityLogs: [
          {
            id: `act-wbill-${Date.now().toString(36)}`,
            actorName: params.adminName,
            actorRole: UserRole.ADMIN_STAFF,
            action: "Wash Bill Updated",
            module: "WASH",
            targetId: target.trackingCode,
            details: `Saved editable wash invoice for ${target.trackingCode} — Grand Total ₹${params.billing.grandTotal}.`,
            timestamp: nowIso,
          },
          ...state.activityLogs,
        ],
      };

      setState(nextState);
      saveStoreToStorage(nextState);
      return { ok: true };
    },
    [state]
  );

  return (
    <AppStoreContext.Provider
      value={{
        isHydrated,
        serviceRequests: state.serviceRequests,
        washRequests: state.washRequests,
        usedCars: state.usedCars,
        spareParts: state.spareParts,
        enquiries: state.enquiries,
        notifications: state.notifications,
        activityLogs: state.activityLogs,
        whatsappLogs: state.whatsappLogs,
        workshopSettings: state.workshopSettings,
        staffUsers: state.staffUsers,
        thirdPartyOrders: state.thirdPartyOrders,
        serviceFeedbacks: state.serviceFeedbacks,
        createServiceBooking,
        updateServiceRequest,
        updateServiceJobCard,
        updateJobCardServiceItem,
        markAllJobCardServicesCompleted,
        markJobCardDelivered,
        submitServiceFeedback,
        createThirdPartyOrder,
        updateThirdPartyOrderStatus,
        updateThirdPartyOrder,
        createWashBooking,
        refreshWashBookings,
        updateWashStatus,
        deleteWashBooking,
        saveServiceBilling,
        saveWashBilling,
        addUsedCar,
        updateUsedCar,
        deleteUsedCar,
        addSparePart,
        updateSparePart,
        deleteSparePart,
        createEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        toggleNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        clearAllNotifications,
        addStaffUser,
        updateStaffUser,
        deleteStaffUser,
        updateWorkshopSettings,
        logWhatsAppPreview,
        retryWhatsAppLog,
        findBookingByTrackingCode,
        resetDemoData,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used within an AppStoreProvider");
  }
  return ctx;
}
