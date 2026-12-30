import {
  ServiceStatus,
  ServiceTypeOption,
  WashPackage,
  WashStatus,
} from "@shared/enums";

export const TRACKING_PREFIX = {
  SERVICE: "CS-",
  WASH: "CW-",
} as const;

export const SERVICE_STATUS_FLOW: ServiceStatus[] = [
  ServiceStatus.REGISTERED,
  ServiceStatus.VEHICLE_RECEIVED,
  ServiceStatus.INSPECTION,
  ServiceStatus.IN_PROGRESS,
  ServiceStatus.READY_FOR_DELIVERY,
  ServiceStatus.COMPLETED,
  ServiceStatus.DELIVERED,
];

export const SERVICE_SPECIAL_STATUSES: ServiceStatus[] = [
  ServiceStatus.ON_HOLD,
  ServiceStatus.CANCELLED,
];

export const WASH_STATUS_FLOW: WashStatus[] = [
  WashStatus.REGISTERED,
  WashStatus.VEHICLE_RECEIVED,
  WashStatus.WASHING_IN_PROGRESS,
  WashStatus.COMPLETED,
  WashStatus.DELIVERED,
];

export const SERVICE_OPTIONS: ServiceTypeOption[] = [
  ServiceTypeOption.GENERAL_SERVICE,
  ServiceTypeOption.OIL_CHANGE,
  ServiceTypeOption.BRAKE,
  ServiceTypeOption.AC,
  ServiceTypeOption.TYRE,
  ServiceTypeOption.BATTERY,
  ServiceTypeOption.OTHER,
];

export const WASH_PACKAGE_OPTIONS: WashPackage[] = [
  WashPackage.BASIC,
  WashPackage.INTERIOR,
  WashPackage.FULL,
  WashPackage.FOAM,
];

export const WHATSAPP_TEMPLATES = {
  REGISTRATION_CONFIRMED:
    "Hi {name}, your {module} request for {carModel} is registered. Tracking code: {code}. Track: {link}",
  VEHICLE_RECEIVED:
    "Your {carModel} has been received. Code {code}.",
  STATUS_UPDATED:
    "Update for {code}: status is now {status}. {remarks}",
  READY_FOR_DELIVERY:
    "Your {carModel} is ready for pickup.",
  COMPLETED:
    "Your service is completed. Thank you! Code {code}.",
} as const;
