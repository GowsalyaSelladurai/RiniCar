
import type {
  CarAvailability,
  EnquiryStatus,
  FuelType,
  NotificationType,
  PartAvailability,
  PartCondition,
  ServiceStatus,
  ServiceTypeOption,
  ThirdPartyOrderStatus,
  TransmissionType,
  UserRole,
  WashPackage,
  WashStatus,
  WhatsAppDeliveryStatus,
} from "@shared/enums";

export interface Customer {
  id: string;
  name: string;
  whatsappNumber: string;
  createdAt: string;
}

export interface StatusLogEntry {
  id: string;
  trackingCode: string;
  status: ServiceStatus | WashStatus;
  remarks?: string;
  updatedBy: string;
  timestamp: string;
}

export interface JobCardPhotos {
  front?: string;
  back?: string;
  top?: string;
  bottom?: string;
  rightSide?: string;
  leftSide?: string;
}

// Professional Job Card data
export interface JobCardDraft {
  customerEmail: string;
  customerAddress: string;
  transmission: string;
  vin: string;

  labourRows: any[];
  partRows: any[];

  serviceAdvisor: string;
  assignedTechnician: string;
  receivedDate: string;
  expectedDelivery: string;

  inspection: Record<string, string>;
  inspectionNotes: string;
  technicianObservations: string;
  additionalWork: string;

  approvalStatus: string;
  approvalDate: string;
  approvalNotes: string;

  qualityChecks: Record<string, boolean>;
  qualityInspector: string;
  qualityRemarks: string;

  deliveryDate: string;
  deliveredBy: string;
  customerReceivedVehicle: boolean;
  customerReceivedInvoice: boolean;
  nextServiceInfo: string;
}

export type VehicleFuelType =
  | "Petrol"
  | "Diesel"
  | "CNG"
  | "Electric"
  | "Hybrid"
  | "Petrol + CNG";

export type VehicleDamageArea =
  | "Front Bumper"
  | "Rear Bumper"
  | "Left Side"
  | "Right Side"
  | "Driver Door"
  | "Passenger Door"
  | "Left Mirror"
  | "Right Mirror"
  | "Bonnet"
  | "Roof"
  | "Boot"
  | "Windshield / Glass"
  | "Interior"
  | "Other";

export interface PreExistingDamageEntry {
  id: string;
  area: VehicleDamageArea;
  description: string;
  photoUrl?: string;
}

export type ServiceItemStatus = "Pending" | "In Progress" | "Completed";

export interface ServiceItemPartUsed {
  name: string;
  quantity: number;
  cost: number;
}

export interface ServiceTaskItem {
  id: string;
  name: string;
  status: ServiceItemStatus;
  workNotes?: string;
  quantity: number;
  unit: string;
  partsUsed?: ServiceItemPartUsed[];
  cost: number;
  completedAt?: string;
}

export interface BillingServiceItem {
  id: string;
  name: string;
  rate: number;
}

export interface BillingPartItem {
  id: string;
  name: string;
  quantity: number;
  sellingRate: number;
}

export interface ServiceBillingData {
  serviceItems: BillingServiceItem[];
  labourCost: number;
  spareParts: BillingPartItem[];
  discount: number;
  taxPercent: number;
  subtotal: number;
  grandTotal: number;
  updatedAt: string;
}

export interface WashBillingItem {
  id: string;
  name: string;
  rate: number;
}

export interface WashBillingData {
  washPackage: WashPackage;
  items: WashBillingItem[];
  discount: number;
  grandTotal: number;
  updatedAt: string;
}

export interface InvoiceHistoryEntry {
  id: string;
  grandTotal: number;
  savedAt: string;
  summary: string;
}

export interface ServiceRequest {
  id: string;
  trackingCode: string;
  customerId: string;
  customerName: string;
  whatsappNumber: string;
  carModel: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  fuelType?: string;
  registrationNumber?: string;
  kmRun?: number;

  vehiclePhotos?: JobCardPhotos;

  // Professional Job Card information
  jobCardDraft?: JobCardDraft;

  preExistingDamages?: PreExistingDamageEntry[];
  estimatedDeliveryAt?: string;
  nextRecommendedServiceDate?: string;
  reportedComplaints?: string;
  labourCost?: number;
  partsTotal?: number;
  createdByRole?: "CUSTOMER" | "ADMIN_WALK_IN";
  completedAt?: string;
  feedbackToken?: string;
  feedbackRequestedAt?: string;
  servicesRequired: ServiceTypeOption[];
  serviceItems?: ServiceTaskItem[];
  deliveryStatus?: "Pending" | "Ready for Delivery" | "Delivered";
  deliveredAt?: string;
  notes?: string;
  whatsappConsent: boolean;
  status: ServiceStatus;
  estimatedCompletionTime?: string;
  estimatedCost?: number;
  billing?: ServiceBillingData;
  invoiceHistory?: InvoiceHistoryEntry[];
  adminRemarks?: string;
  statusHistory: StatusLogEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface WashRequest {
  id: string;
  trackingCode: string;
  customerId: string;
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
  billing?: WashBillingData;
  invoiceHistory?: InvoiceHistoryEntry[];
  createdByRole?: "CUSTOMER" | "ADMIN_WALK_IN";
  washPackage: WashPackage;
  notes?: string;
  whatsappConsent: boolean;
  status: WashStatus;
  adminRemarks?: string;
  statusHistory: StatusLogEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface CarImage {
  id: string;
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface UsedCar {
  id: string;
  slug?: string;
  make: string;
  model: string;
  variant?: string;
  year: number;
  fuelType: FuelType;
  transmission: TransmissionType;
  kilometresDriven: number;
  ownerCount: number;
  price: number;
  availability: CarAvailability;
  exteriorColor?: string;
  interiorDetails?: string;
  description?: string;
  images: CarImage[];
  createdAt: string;
}

export interface SparePart {
  id: string;
  slug?: string;
  sku?: string;
  name: string;
  category?: string;
  compatibleMake: string;
  compatibleModel: string;
  compatibleYearRange: string;
  condition: PartCondition;
  price: number;
  quantity: number;
  availability: PartAvailability;
  images: string[];
  description?: string;
  specifications?: Record<string, string>;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  type: "CAR" | "PART" | "GENERAL";
  targetId?: string;
  targetLabel?: string;
  vehicleModel?: string;
  customerName: string;
  whatsappNumber: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  lastLoginAt?: string;
}

export type NotificationRecordType =
  | "SERVICE"
  | "WASH"
  | "ENQUIRY"
  | "THIRD_PARTY_ORDER"
  | "FEEDBACK"
  | "BILLING_SERVICE"
  | "BILLING_WASH";

export interface AdminNotification {
  id: string;
  type: NotificationType;
  customerName: string;
  carModel?: string;
  trackingCode?: string;
  recordId?: string;
  recordType?: NotificationRecordType;
  targetRoute: string;
  read: boolean;
  createdAt: string;
}

export interface WhatsAppMessageLog {
  id: string;
  trackingCode: string;
  recipientName?: string;
  recipientNumber: string;
  trigger: string;
  messageBody: string;
  deliveryStatus: WhatsAppDeliveryStatus;
  sentAt: string;
}

export interface AdminActivityLog {
  id: string;
  actorName: string;
  actorRole: UserRole | "Customer Portal";
  action: string;
  module: "SERVICE" | "WASH" | "CAR" | "PART" | "ENQUIRY" | "STAFF" | "SETTINGS" | "WHATSAPP";
  targetId?: string;
  details: string;
  timestamp: string;
}

export interface ThirdPartyOrder {
  id: string;
  orderCode: string;
  partName: string;
  supplierName: string;
  /** Admin-only presentation in frontend demo; backend enforcement required in production. */
  productPrice: number;
  /** Admin-only presentation in frontend demo; backend enforcement required in production. */
  transportCost: number;
  totalPrice: number;
  status: ThirdPartyOrderStatus;
  linkedTrackingCode?: string;
  customerName?: string;
  whatsappNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerThirdPartyOrderView {
  orderCode: string;
  partName: string;
  totalPrice: number;
  status: ThirdPartyOrderStatus;
  updatedAt: string;
}

export interface ServiceFeedback {
  id: string;
  trackingCode: string;
  token: string;
  customerName: string;
  carModel: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  eligibleAt: string;
  submittedAt: string;
}

export interface WorkshopSettings {
  workshopName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  operatingHours: string;
  currency: "INR";
  timezone: string;
  notificationSoundEnabled: boolean;
  mockWhatsAppAlertsEnabled: boolean;
  mockEmailAlertsEnabled: boolean;
}
