import { TRACKING_PREFIX, WHATSAPP_TEMPLATES } from "@shared/constants/workflows";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 8;

function getRandomChar(): string {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return CODE_ALPHABET[buf[0] % CODE_ALPHABET.length];
  }
  return CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
}

/**
 * Generates a unique, non-sequential alphanumeric tracking code
 * (e.g., CS-8K4M2Q9P or CW-7N3P5R2X).
 */
export function generateTrackingCode(
  prefix: (typeof TRACKING_PREFIX)[keyof typeof TRACKING_PREFIX],
  existingCodes: Iterable<string>
): string {
  const existingSet = new Set(existingCodes);

  for (let attempt = 0; attempt < 50; attempt++) {
    let suffix = "";
    for (let i = 0; i < CODE_LENGTH; i++) {
      suffix += getRandomChar();
    }
    const candidate = `${prefix}${suffix}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }

  const entropy = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}${entropy}${getRandomChar()}${getRandomChar()}${getRandomChar()}${getRandomChar()}`;
}

export function buildRegistrationWhatsAppPreview(params: {
  customerName: string;
  moduleLabel: "service" | "wash";
  carModel: string;
  trackingCode: string;
}): string {
  return WHATSAPP_TEMPLATES.REGISTRATION_CONFIRMED.replace(
    "{name}",
    params.customerName
  )
    .replace("{module}", params.moduleLabel)
    .replace("{carModel}", params.carModel)
    .replace("{code}", params.trackingCode)
    .replace("{link}", `https://rinicarcare.in/track?code=${params.trackingCode}`);
}

export function buildStatusUpdateWhatsAppPreview(params: {
  carModel: string;
  trackingCode: string;
  status: string;
  remarks?: string;
}): string {
  if (params.status === "Vehicle Received") {
    return WHATSAPP_TEMPLATES.VEHICLE_RECEIVED.replace(
      "{carModel}",
      params.carModel
    ).replace("{code}", params.trackingCode);
  }
  if (params.status === "Ready for Delivery") {
    return WHATSAPP_TEMPLATES.READY_FOR_DELIVERY.replace(
      "{carModel}",
      params.carModel
    );
  }
  if (params.status === "Completed" || params.status === "Delivered") {
    return WHATSAPP_TEMPLATES.COMPLETED.replace("{code}", params.trackingCode);
  }
  return WHATSAPP_TEMPLATES.STATUS_UPDATED.replace("{code}", params.trackingCode)
    .replace("{status}", params.status)
    .replace("{remarks}", params.remarks?.trim() || "");
}

export function buildEnquiryWhatsAppPreview(params: {
  customerName: string;
  enquiryType: "CAR" | "PART" | "GENERAL";
  targetLabel?: string;
  enquiryId: string;
}): string {
  const subject =
    params.targetLabel ||
    (params.enquiryType === "CAR"
      ? "used vehicle"
      : params.enquiryType === "PART"
        ? "spare part"
        : "automotive enquiry");
  return `Hi ${params.customerName}, thank you for contacting RINI CAR CARE regarding ${subject}. Reference: ${params.enquiryId}. Our team will respond on WhatsApp shortly.`;
}

export function generateFeedbackToken(trackingCode: string): string {
  const clean = trackingCode.replace(/[^A-Z0-9]/gi, "").slice(-4).toUpperCase();
  let rand = "";
  for (let i = 0; i < 4; i++) {
    rand += getRandomChar();
  }
  return `FB-${clean}-${rand}`;
}

export function buildDeliveryEstimateWhatsAppPreview(params: {
  customerName: string;
  trackingCode: string;
  carModel: string;
  estimatedDelivery: string;
}): string {
  return `Hi ${params.customerName}, your RINI CAR CARE service (${params.trackingCode}) for ${params.carModel} has a revised estimated delivery: ${params.estimatedDelivery}. Track live: https://rinicarcare.in/track?code=${params.trackingCode}`;
}

export function buildThirdPartyOrderWhatsAppPreview(params: {
  customerName: string;
  orderCode: string;
  partName: string;
  status: string;
  totalPrice: number;
}): string {
  return `Hi ${params.customerName}, your spare part order (${params.orderCode}) for "${params.partName}" is now ${params.status}. Total Amount: ₹${params.totalPrice.toLocaleString("en-IN")}.`;
}

export function buildInvoiceWhatsAppPreview(params: {
  customerName: string;
  trackingCode: string;
  carModel: string;
  grandTotal: number;
}): string {
  return `Hi ${params.customerName}, your RINI CAR CARE service invoice for ${params.carModel} (${params.trackingCode}) is ready. Grand Total: ₹${params.grandTotal.toLocaleString("en-IN")}. View details: https://rinicarcare.in/track?code=${params.trackingCode}`;
}

export function buildFeedbackRequestWhatsAppPreview(params: {
  customerName: string;
  trackingCode: string;
  feedbackToken: string;
}): string {
  return `Hi ${params.customerName}, thank you for servicing with RINI CAR CARE (${params.trackingCode}). Please share your 1-minute feedback (2 days post-delivery): https://rinicarcare.in/feedback?token=${params.feedbackToken}&code=${params.trackingCode}`;
}

export function buildReadyForDeliveryWhatsAppPreview(params: {
  customerName: string;
  trackingCode: string;
  carModel: string;
  registrationNumber?: string;
  completedServices: string[];
  nextRecommendedServiceDate?: string;
}): string {
  const regText = params.registrationNumber
    ? ` (${params.registrationNumber})`
    : "";
  const servicesText =
    params.completedServices.length > 0
      ? params.completedServices.join(", ")
      : "Requested services";
  const nextDateText = params.nextRecommendedServiceDate
    ? ` Next recommended service date: ${params.nextRecommendedServiceDate}.`
    : "";
  return `Hi ${params.customerName}, your ${params.carModel}${regText} is Ready for Delivery! Tracking Code: ${params.trackingCode}. Completed services: ${servicesText}.${nextDateText} Track live: https://rinicarcare.in/track?code=${params.trackingCode}`;
}
