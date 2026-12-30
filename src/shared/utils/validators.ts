import { ServiceTypeOption, WashPackage } from "@shared/enums";
import { normalizeIndianMobile } from "./formatters";

export interface ServiceBookingFormValues {
  customerName: string;
  whatsappNumber: string;
  carModel: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  fuelType?: string;
  registrationNumber?: string;
  kmRun?: string;
  servicesRequired: ServiceTypeOption[];
  notes: string;
  whatsappConsent: boolean;
}

export type ServiceBookingFieldErrors = Partial<
  Record<keyof ServiceBookingFormValues | "antiSpam", string>
>;

export function validateCustomerName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return "Customer name is required.";
  if (trimmed.length < 2) return "Name must be at least 2 characters.";
  if (trimmed.length > 60) return "Name must be 60 characters or fewer.";
  return undefined;
}

export function validateIndianMobile(mobile: string): string | undefined {
  const digits = normalizeIndianMobile(mobile);
  if (!digits) return "WhatsApp mobile number is required.";
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return "Enter a valid 10-digit Indian mobile number (starting with 6–9).";
  }
  return undefined;
}

export function validateCarModel(carModel: string): string | undefined {
  const trimmed = carModel.trim();
  if (!trimmed) return "Car make and model is required.";
  if (trimmed.length < 2) return "Enter a valid car make and model.";
  if (trimmed.length > 80) return "Car model must be 80 characters or fewer.";
  return undefined;
}

export function validateServiceSelection(
  services: ServiceTypeOption[]
): string | undefined {
  if (!services || services.length === 0) {
    return "Select at least one service type.";
  }
  return undefined;
}

/** Normalize Indian vehicle registration number: uppercase, alphanumeric only, max 10 chars. */
export function normalizeRegistrationNumber(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
}

export function validateRegistrationNumber(
  reg: string,
  required = true
): string | undefined {
  const trimmed = reg.trim().toUpperCase().replace(/\s+/g, "");
  if (!trimmed) {
    return required ? "MAC / Vehicle Registration Number is required." : undefined;
  }
  if (/[^A-Z0-9]/.test(trimmed)) {
    return "Registration number must contain only letters and numbers (max 10 characters).";
  }
  if (trimmed.length < 4 || trimmed.length > 10) {
    return "Enter a valid registration number (4–10 alphanumeric characters, e.g. TN30AB2000).";
  }
  return undefined;
}

export function validateKmRun(km: string): string | undefined {
  const trimmed = km.trim();
  if (!trimmed) return "KM Run / Odometer reading is required.";
  const num = Number(trimmed);
  if (Number.isNaN(num) || num < 0 || num > 1000000) {
    return "Enter a valid KM reading between 0 and 1,000,000.";
  }
  return undefined;
}

export function validateServiceBookingForm(
  values: ServiceBookingFormValues,
  antiSpamVerified: boolean
): {
  isValid: boolean;
  errors: ServiceBookingFieldErrors;
} {
  const errors: ServiceBookingFieldErrors = {};

  const nameErr = validateCustomerName(values.customerName);
  if (nameErr) errors.customerName = nameErr;

  const mobileErr = validateIndianMobile(values.whatsappNumber);
  if (mobileErr) errors.whatsappNumber = mobileErr;

  if (values.vehicleBrand !== undefined && !values.vehicleBrand.trim()) {
    errors.vehicleBrand = "Vehicle brand is required.";
  }
  if (values.vehicleModel !== undefined && !values.vehicleModel.trim()) {
    errors.vehicleModel = "Vehicle model is required.";
  }
  if (values.registrationNumber !== undefined) {
    const regErr = validateRegistrationNumber(values.registrationNumber);
    if (regErr) errors.registrationNumber = regErr;
  }
  if (values.kmRun !== undefined) {
    const kmErr = validateKmRun(values.kmRun);
    if (kmErr) errors.kmRun = kmErr;
  }

  const combinedCar =
    values.vehicleBrand && values.vehicleModel
      ? `${values.vehicleBrand.trim()} ${values.vehicleModel.trim()}`
      : values.carModel;
  const carErr = validateCarModel(combinedCar);
  if (carErr && !errors.vehicleBrand && !errors.vehicleModel) {
    errors.carModel = carErr;
  }

  const serviceErr = validateServiceSelection(values.servicesRequired);
  if (serviceErr) errors.servicesRequired = serviceErr;

  if (!values.whatsappConsent) {
    errors.whatsappConsent =
      "Please agree to receive service updates on WhatsApp.";
  }

  if (!antiSpamVerified) {
    errors.antiSpam = "Please complete the human verification check.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface WashBookingFormValues {
  customerName: string;
  whatsappNumber: string;
  carModel: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  fuelType?: string;
  registrationNumber?: string;
  washPackage: WashPackage | "";
  notes: string;
  whatsappConsent: boolean;
}

export type WashBookingFieldErrors = Partial<
  Record<keyof WashBookingFormValues | "antiSpam", string>
>;

export function validateWashPackage(
  washPackage: WashPackage | ""
): string | undefined {
  if (!washPackage) {
    return "Please select a wash package.";
  }
  return undefined;
}

export function validateWashBookingForm(
  values: WashBookingFormValues,
  antiSpamVerified: boolean
): {
  isValid: boolean;
  errors: WashBookingFieldErrors;
} {
  const errors: WashBookingFieldErrors = {};

  const nameErr = validateCustomerName(values.customerName);
  if (nameErr) errors.customerName = nameErr;

  const mobileErr = validateIndianMobile(values.whatsappNumber);
  if (mobileErr) errors.whatsappNumber = mobileErr;

  const carErr = validateCarModel(values.carModel);
  if (carErr) errors.carModel = carErr;

  const pkgErr = validateWashPackage(values.washPackage);
  if (pkgErr) errors.washPackage = pkgErr;

  if (values.registrationNumber) {
    const regErr = validateRegistrationNumber(values.registrationNumber, false);
    if (regErr) errors.registrationNumber = regErr;
  }

  if (!values.whatsappConsent) {
    errors.whatsappConsent =
      "Please agree to receive wash updates on WhatsApp.";
  }

  if (!antiSpamVerified) {
    errors.antiSpam = "Please complete the human verification check.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

function pad2(num: number): string {
  return String(num).padStart(2, "0");
}

/** Current local date-time formatted for `<input type="datetime-local" min={...}>`. */
export function getLocalDateTimeMin(now = new Date()): string {
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}T${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

/** Tomorrow's local date formatted (`YYYY-MM-DD`) so past dates and today are disabled. */
export function getTomorrowLocalDateMin(now = new Date()): string {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return `${tomorrow.getFullYear()}-${pad2(tomorrow.getMonth() + 1)}-${pad2(tomorrow.getDate())}`;
}

export function validateEstimatedDeliveryDateTime(
  value: string
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return "Enter a valid estimated delivery date and time.";
  }

  // Reject past dates and earlier times on the current date (60s grace for form fill).
  if (parsed.getTime() < Date.now() - 60_000) {
    return "Estimated delivery date and time cannot be in the past.";
  }

  return undefined;
}

export function validateNextRecommendedServiceDate(
  value: string
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return "Enter a valid next recommended service date.";
  }

  const tomorrowMin = getTomorrowLocalDateMin();
  if (trimmed < tomorrowMin) {
    return "Next recommended service date must be a future date (after today).";
  }

  return undefined;
}

export interface PasswordRequirementCheck {
  key: string;
  label: string;
  met: boolean;
}

export function getPasswordRequirementChecks(
  password: string
): PasswordRequirementCheck[] {
  return [
    {
      key: "minLength",
      label: "Minimum 8 characters",
      met: password.length >= 8,
    },
    {
      key: "uppercase",
      label: "At least one uppercase letter (A-Z)",
      met: /[A-Z]/.test(password),
    },
    {
      key: "lowercase",
      label: "At least one lowercase letter (a-z)",
      met: /[a-z]/.test(password),
    },
    {
      key: "number",
      label: "At least one number (0-9)",
      met: /[0-9]/.test(password),
    },
    {
      key: "special",
      label: "At least one special character",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function isStrongPassword(password: string): boolean {
  return getPasswordRequirementChecks(password).every((rule) => rule.met);
}
