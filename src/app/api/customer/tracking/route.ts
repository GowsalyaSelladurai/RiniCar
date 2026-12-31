
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/backend/config/prisma";

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function jsonObject(value: unknown): Record<string, unknown> {
  return isObject(value) ? value : {};
}

// Reconstruct frontend Job Card Draft from PostgreSQL JSON columns.
function buildJobCardDraft(booking: {
  jobCardDetails: unknown;
  workshopAssignment: unknown;
  inspectionData: unknown;
  customerApproval: unknown;
  qualityCheck: unknown;
  deliveryDetails: unknown;
}) {
  const details = jsonObject(booking.jobCardDetails);
  const workshop = jsonObject(booking.workshopAssignment);
  const inspection = jsonObject(booking.inspectionData);
  const approval = jsonObject(booking.customerApproval);
  const quality = jsonObject(booking.qualityCheck);
  const delivery = jsonObject(booking.deliveryDetails);

  return {
    // Job Card details
    customerEmail: details.customerEmail ?? "",
    customerAddress: details.customerAddress ?? "",
    transmission: details.transmission ?? "",
    vin: details.vin ?? "",
    labourRows: details.labourRows ?? [],
    partRows: details.partRows ?? [],

    // Workshop assignment
    serviceAdvisor: workshop.serviceAdvisor ?? "",
    assignedTechnician: workshop.assignedTechnician ?? "",
    receivedDate: workshop.receivedDate ?? "",
    expectedDelivery: workshop.expectedDelivery ?? "",

    // Inspection
    inspection: inspection.inspection ?? {},
    inspectionNotes: inspection.inspectionNotes ?? "",
    technicianObservations:
      inspection.technicianObservations ?? "",
    additionalWork: inspection.additionalWork ?? "",

    // Customer approval
    approvalStatus: approval.approvalStatus ?? "",
    approvalDate: approval.approvalDate ?? "",
    approvalNotes: approval.approvalNotes ?? "",

    // Quality check
    qualityChecks: quality.qualityChecks ?? {},
    qualityInspector: quality.qualityInspector ?? "",
    qualityRemarks: quality.qualityRemarks ?? "",

    // Delivery details
    deliveryDate: delivery.deliveryDate ?? "",
    deliveredBy: delivery.deliveredBy ?? "",
    customerReceivedVehicle:
      delivery.customerReceivedVehicle ?? false,
    customerReceivedInvoice:
      delivery.customerReceivedInvoice ?? false,
    nextServiceInfo: delivery.nextServiceInfo ?? "",
  };
}

// GET customer booking details using tracking code
// and last 4 digits of registered mobile number.
export async function GET(request: NextRequest) {
  try {
    const trackingCode = request.nextUrl.searchParams
      .get("code")
      ?.trim()
      .toUpperCase();

    const lastFourMobile = request.nextUrl.searchParams
      .get("last4")
      ?.replace(/\D/g, "");

    // Validate required parameters
    if (!trackingCode || !lastFourMobile) {
      return NextResponse.json(
        {
          error:
            "Tracking code and mobile verification are required.",
        },
        { status: 400 }
      );
    }

    if (lastFourMobile.length !== 4) {
      return NextResponse.json(
        {
          error:
            "Enter the last 4 digits of your mobile number.",
        },
        { status: 400 }
      );
    }

    // Fetch latest booking information from PostgreSQL
    const booking = await prisma.serviceBooking.findUnique({
      where: {
        trackingCode,
      },
      include: {
        customer: true,
        vehicle: true,
        statusHistory: {
          orderBy: {
            timestamp: "asc",
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        {
          error: "No booking found with this tracking code.",
        },
        { status: 404 }
      );
    }

    // Verify registered mobile number
    const registeredMobile = booking.customer.whatsapp.replace(
      /\D/g,
      ""
    );

    if (!registeredMobile.endsWith(lastFourMobile)) {
      return NextResponse.json(
        {
          error: "Mobile number verification failed.",
        },
        { status: 401 }
      );
    }

    // Return latest booking data to customer
    return NextResponse.json(
      {
        message: "Booking details retrieved successfully.",

        booking: {
          id: booking.id,
          trackingCode: booking.trackingCode,

          customerId: booking.customerId,
          customerName: booking.customer.name,
          whatsappNumber: booking.customer.whatsapp,

          // Vehicle information
          vehicle: {
            brand: booking.vehicle.brand,
            model: booking.vehicle.model,
            registrationNumber:
              booking.vehicle.registration,
            fuelType: booking.vehicle.fuelType,
            kmRun: booking.vehicle.kmRun,
          },

          // Basic service information
          servicesRequired: booking.servicesRequired,
          notes: booking.notes,
          whatsappConsent: booking.whatsappConsent,

          status: booking.status,
          createdByRole: booking.createdByRole,

          // Job Card data reconstructed in frontend format
          jobCardDraft: buildJobCardDraft(booking),

          // Existing photo data - unchanged
          jobCardPhotos:
            booking.jobCardPhotos ?? null,

          // Billing information
          billing: booking.billing ?? null,

          serviceItems:
            booking.serviceItems ?? null,

          invoiceHistory:
            booking.invoiceHistory ?? null,

          labourCost:
            booking.labourCost ?? null,

          partsTotal:
            booking.partsTotal ?? null,

          estimatedCost:
            booking.estimatedCost ?? null,

          // Service information
          reportedComplaints:
            booking.reportedComplaints ?? null,

          estimatedCompletionTime:
            booking.estimatedCompletionTime ?? null,

          estimatedDeliveryAt:
            booking.estimatedDeliveryAt ?? null,

          nextRecommendedServiceDate:
            booking.nextRecommendedServiceDate ?? null,

          deliveryStatus:
            booking.deliveryStatus ?? null,

          completedAt:
            booking.completedAt ?? null,

          deliveredAt:
            booking.deliveredAt ?? null,

          // Status history
          statusHistory: booking.statusHistory.map(
            (log) => ({
              id: log.id,
              status: log.status,
              remarks: log.remarks,
              updatedBy: log.updatedBy,
              timestamp: log.timestamp,
            })
          ),

          createdAt: booking.createdAt,
          updatedAt: booking.updatedAt,
        },
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Customer Tracking API Error:", error);

    return NextResponse.json(
      {
        error: "Unable to retrieve booking details.",
      },
      { status: 500 }
    );
  }
}
