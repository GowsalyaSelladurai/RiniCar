import type {
  AdminNotification,
  AdminUser,
  ServiceRequest,
  StatusLogEntry,
  WashRequest,
} from "@shared/types";
import type { ServiceStatus, WashStatus } from "@shared/enums";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface BookingConfirmationResponse {
  trackingCode: string;
  module: "SERVICE" | "WASH";
  status: ServiceStatus | WashStatus;
  createdAt: string;
  whatsappPreviewMessage: string;
}

export interface MaskedTrackingResponse {
  trackingCode: string;
  module: "SERVICE" | "WASH";
  maskedCustomerName: string;
  maskedMobile: string;
  carModel: string;
  requestedSummary: string;
  currentStatus: ServiceStatus | WashStatus;
  adminRemarks?: string;
  estimatedCompletionTime?: string;
  statusHistory: StatusLogEntry[];
}

export interface AdminAuthResponse {
  user: AdminUser;
  sessionExpiresAt: string;
}

export interface DashboardSummaryResponse {
  totalServiceRequests: number;
  pendingServices: number;
  inProgressServices: number;
  completedToday: number;
  totalWashBookings: number;
  totalEnquiries: number;
  recentServices: ServiceRequest[];
  recentWashes: WashRequest[];
  unreadNotifications: AdminNotification[];
}
