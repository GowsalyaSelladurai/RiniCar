import type {
  CarAvailability,
  EnquiryStatus,
  FuelType,
  PartCondition,
  ServiceStatus,
  ServiceTypeOption,
  TransmissionType,
  UserRole,
  WashPackage,
  WashStatus,
} from "@shared/enums";

import type { JobCardPhotos, PreExistingDamageEntry } from "@shared/types";

export interface CreateServiceBookingRequest {
  customerName: string;
  whatsappNumber: string;
  carModel: string;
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
  createdByRole?: "CUSTOMER" | "ADMIN_WALK_IN";
  servicesRequired: ServiceTypeOption[];
  notes?: string;
  whatsappConsent: boolean;
}

export interface CreateWashBookingRequest {
  customerName: string;
  whatsappNumber: string;
  carModel: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  fuelType?: string;
  registrationNumber?: string;
  kmRun?: number;
  preExistingDamages?: PreExistingDamageEntry[];
  estimatedCost?: number;
  createdByRole?: "CUSTOMER" | "ADMIN_WALK_IN";
  washPackage: WashPackage;
  notes?: string;
  whatsappConsent: boolean;
}

export interface TrackServiceRequest {
  trackingCode: string;
  lastFourMobile?: string;
}

export interface UpdateServiceStatusRequest {
  trackingCode: string;
  status: ServiceStatus;
  adminRemarks?: string;
  estimatedCompletionTime?: string;
  estimatedCost?: number;
}

export interface UpdateWashStatusRequest {
  trackingCode: string;
  status: WashStatus;
  adminRemarks?: string;
}

export interface CreateEnquiryRequest {
  type: "CAR" | "PART" | "GENERAL";
  targetId?: string;
  vehicleModel?: string;
  customerName: string;
  whatsappNumber: string;
  message: string;
}

export interface UpdateEnquiryStatusRequest {
  enquiryId: string;
  status: EnquiryStatus;
}

export interface UpsertUsedCarRequest {
  make: string;
  model: string;
  year: number;
  fuelType: FuelType;
  transmission: TransmissionType;
  kilometresDriven: number;
  ownerCount: number;
  price: number;
  availability: CarAvailability;
  description?: string;
  imageUrls: string[];
}

export interface UpsertSparePartRequest {
  name: string;
  compatibleMake: string;
  compatibleModel: string;
  compatibleYearRange: string;
  condition: PartCondition;
  price: number;
  quantity: number;
  imageUrls: string[];
  description?: string;
}

export interface AdminLoginRequest {
  username: string;
  password: string;
  rememberMe?: boolean;
  otpCode?: string;
}

export interface UpsertStaffRequest {
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
}
