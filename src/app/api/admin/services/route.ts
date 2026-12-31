
import { NextResponse } from "next/server";
import { prisma } from "@/backend/config/prisma";

type JsonObject = Record<string, unknown>;

function toObject(value: unknown): JsonObject {
  if (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  ) {
    return value as JsonObject;
  }

  return {};
}

function toArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export async function GET() {
  try {
    const bookings = await prisma.serviceBooking.findMany({
      include: {
        customer: true,
        vehicle: true,
        statusHistory: {
          orderBy: {
            timestamp: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const services = bookings.map((booking) => {
      // Professional Job Card JSON fields
      const jobCardDetails = toObject(booking.jobCardDetails);
      const workshopAssignment = toObject(
        booking.workshopAssignment
      );
      const inspectionData = toObject(booking.inspectionData);
      const customerApproval = toObject(booking.customerApproval);
      const qualityCheck = toObject(booking.qualityCheck);
      const deliveryDetails = toObject(booking.deliveryDetails);

      const hasJobCardData =
        Object.keys(jobCardDetails).length > 0 ||
        Object.keys(workshopAssignment).length > 0 ||
        Object.keys(inspectionData).length > 0 ||
        Object.keys(customerApproval).length > 0 ||
        Object.keys(qualityCheck).length > 0 ||
        Object.keys(deliveryDetails).length > 0;

      return {
        id: String(booking.id),
        trackingCode: booking.trackingCode,

        customerId: String(booking.customerId),
        customerName: booking.customer.name,
        whatsappNumber: booking.customer.whatsapp,

        carModel: `${booking.vehicle.brand} ${booking.vehicle.model}`,
        vehicleBrand: booking.vehicle.brand,
        vehicleModel: booking.vehicle.model,
        fuelType: booking.vehicle.fuelType ?? "",
        registrationNumber: booking.vehicle.registration ?? "",
        kmRun: booking.vehicle.kmRun ?? undefined,

        // Six-angle vehicle inspection photos
        // Existing photo functionality remains unchanged
        vehiclePhotos:
          (booking.jobCardPhotos as
            | {
                front?: string;
                back?: string;
                top?: string;
                bottom?: string;
                rightSide?: string;
                leftSide?: string;
              }
            | null) ?? undefined,

        servicesRequired: booking.servicesRequired,
        notes: booking.notes ?? "",
        whatsappConsent: booking.whatsappConsent,

        status: booking.status,

        statusHistory: booking.statusHistory.map((log) => ({
          id: String(log.id),
          trackingCode: log.trackingCode,
          status: log.status,
          remarks: log.remarks ?? "",
          updatedBy: log.updatedBy,
          timestamp: log.timestamp.toISOString(),
        })),

        estimatedDeliveryAt:
          booking.estimatedDeliveryAt?.toISOString() ?? undefined,

        nextRecommendedServiceDate:
          booking.nextRecommendedServiceDate?.toISOString() ?? undefined,

        reportedComplaints: booking.reportedComplaints ?? undefined,

        estimatedCompletionTime:
          booking.estimatedCompletionTime ?? undefined,

        estimatedCost: booking.estimatedCost ?? undefined,
        labourCost: booking.labourCost ?? undefined,
        partsTotal: booking.partsTotal ?? undefined,

        adminRemarks: booking.adminRemarks ?? undefined,
        overrideReason: booking.overrideReason ?? undefined,

        deliveryStatus: booking.deliveryStatus,

        completedAt:
          booking.completedAt?.toISOString() ?? undefined,

        deliveredAt:
          booking.deliveredAt?.toISOString() ?? undefined,

        feedbackToken: booking.feedbackToken ?? undefined,

        feedbackRequestedAt:
          booking.feedbackRequestedAt?.toISOString() ?? undefined,

        serviceItems: booking.serviceItems ?? undefined,
        billing: booking.billing ?? undefined,
        invoiceHistory: booking.invoiceHistory ?? undefined,

        // Professional Job Card data
        jobCardDraft: hasJobCardData
          ? {
              // Customer & Vehicle Details
              customerEmail:
                jobCardDetails.customerEmail ?? "",
              customerAddress:
                jobCardDetails.customerAddress ?? "",
              transmission:
                jobCardDetails.transmission ?? "",
              vin: jobCardDetails.vin ?? "",

              // Workshop Assignment
              serviceAdvisor:
                workshopAssignment.serviceAdvisor ?? "",
              assignedTechnician:
                workshopAssignment.assignedTechnician ?? "",
              receivedDate:
                workshopAssignment.receivedDate ?? "",
              expectedDelivery:
                workshopAssignment.expectedDelivery ?? "",

              // Inspection
              inspection:
                inspectionData.inspection ?? {},
              inspectionNotes:
                inspectionData.inspectionNotes ?? "",
              technicianObservations:
                inspectionData.technicianObservations ?? "",
              additionalWork:
                inspectionData.additionalWork ?? "",

              // Customer Approval
              approvalStatus:
                customerApproval.approvalStatus ?? "",
              approvalDate:
                customerApproval.approvalDate ?? "",
              approvalNotes:
                customerApproval.approvalNotes ?? "",

              // Quality Check
              qualityChecks:
                qualityCheck.qualityChecks ?? {},
              qualityInspector:
                qualityCheck.qualityInspector ?? "",
              qualityRemarks:
                qualityCheck.qualityRemarks ?? "",

              // Delivery Details
              deliveryDate:
                deliveryDetails.deliveryDate ?? "",
              deliveredBy:
                deliveryDetails.deliveredBy ?? "",
              customerReceivedVehicle:
                deliveryDetails.customerReceivedVehicle ?? false,
              customerReceivedInvoice:
                deliveryDetails.customerReceivedInvoice ?? false,
              nextServiceInfo:
                deliveryDetails.nextServiceInfo ?? "",

              // Labour & Parts Rows
              labourRows: toArray(jobCardDetails.labourRows),
              partRows: toArray(jobCardDetails.partRows),
            }
          : undefined,

        createdAt: booking.createdAt.toISOString(),
        updatedAt: booking.updatedAt.toISOString(),
        createdByRole: booking.createdByRole,
      };
    });

    return NextResponse.json({ services });
  } catch (error) {
    console.error("Admin services fetch error:", error);

    return NextResponse.json(
      { error: "Unable to fetch service bookings." },
      { status: 500 }
    );
  }
}