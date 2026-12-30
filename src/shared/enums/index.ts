export enum ModuleType {
  SERVICE = "SERVICE",
  WASH = "WASH",
  USED_CAR = "USED_CAR",
  SPARE_PART = "SPARE_PART",
}

export enum ServiceTypeOption {
  GENERAL_SERVICE = "General Service",
  OIL_CHANGE = "Oil Change",
  BRAKE = "Brake",
  AC = "AC",
  TYRE = "Tyre",
  BATTERY = "Battery",
  OTHER = "Other",
}

export enum ServiceStatus {
  REGISTERED = "Registered",
  VEHICLE_RECEIVED = "Vehicle Received",
  INSPECTION = "Inspection",
  IN_PROGRESS = "In Progress",
  READY_FOR_DELIVERY = "Ready for Delivery",
  COMPLETED = "Completed",
  DELIVERED = "Delivered",
  ON_HOLD = "On Hold",
  CANCELLED = "Cancelled",
}

export enum WashPackage {
  BASIC = "Basic Wash",
  INTERIOR = "Interior Wash",
  FULL = "Full Wash",
  FOAM = "Foam Wash",
}

export enum WashStatus {
  REGISTERED = "Registered",
  VEHICLE_RECEIVED = "Vehicle Received",
  WASHING_IN_PROGRESS = "Washing in Progress",
  COMPLETED = "Completed",
  DELIVERED = "Delivered",
}

export enum CarAvailability {
  AVAILABLE = "Available",
  RESERVED = "Reserved",
  SOLD = "Sold",
}

export enum FuelType {
  PETROL = "Petrol",
  DIESEL = "Diesel",
  CNG = "CNG",
  ELECTRIC = "Electric",
  HYBRID = "Hybrid",
}

export enum TransmissionType {
  MANUAL = "Manual",
  AUTOMATIC = "Automatic",
}

export enum PartCondition {
  USED = "Used",
  REFURBISHED = "Refurbished",
}

export enum PartAvailability {
  IN_STOCK = "In Stock",
  LOW_STOCK = "Low Stock",
  OUT_OF_STOCK = "Out of Stock",
}

export enum EnquiryStatus {
  NEW = "New",
  CONTACTED = "Contacted",
  CONVERTED = "Converted",
  CLOSED = "Closed",
}

export enum UserRole {
  SUPER_ADMIN = "Super Admin",
  ADMIN_STAFF = "Admin/Staff",
}

export enum NotificationType {
  SERVICE_BOOKING = "Service Booking",
  WALK_IN_SERVICE = "Walk-In Service",
  WASH_BOOKING = "Wash Booking",
  WALK_IN_WASH = "Walk-In Wash",
  CAR_ENQUIRY = "Car Enquiry",
  PART_ENQUIRY = "Part Enquiry",
  GENERAL_ENQUIRY = "General Enquiry",
  THIRD_PARTY_ORDER = "Third-Party Spare Order",
  FEEDBACK = "Service Feedback",
  BILLING_UPDATE = "Billing Update",
  SYSTEM = "System",
}

export enum WhatsAppDeliveryStatus {
  PENDING = "pending",
  PREVIEWED = "previewed",
  SENT = "sent",
  DELIVERED = "delivered",
  READ = "read",
  FAILED = "failed",
}

export enum ThirdPartyOrderStatus {
  ORDERED = "Ordered",
  ARRIVED = "Arrived",
  DELIVERED = "Delivered",
}
