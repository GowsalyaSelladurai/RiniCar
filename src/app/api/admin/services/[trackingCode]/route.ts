
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/backend/config/prisma";
import {
  SERVICE_SPECIAL_STATUSES,
  SERVICE_STATUS_FLOW,
} from "@shared/constants/workflows";

type RouteContext = {
  params: Promise<{
    trackingCode: string;
  }>;
};

const PHOTO_KEYS = [
  "front",
  "back",
  "top",
  "bottom",
  "rightSide",
  "leftSide",
] as const;

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function optionalDate(value: unknown): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date value.");
  }

  return date;
}

function optionalNumber(
  value: unknown
): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;

  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    throw new Error(
      "Amounts must be valid non-negative numbers."
    );
  }

  return number;
}

function mergeJobCardPhotos(
  existingValue: Prisma.JsonValue | null,
  incomingPhotos: unknown
): Record<string, string> {
  if (!isObject(incomingPhotos)) {
    throw new Error("Invalid vehicle inspection photos.");
  }

  const existingPhotos = isObject(existingValue)
    ? existingValue
    : {};

  const mergedPhotos: Record<string, string> = {};

  for (const key of PHOTO_KEYS) {
    const existingPhoto = existingPhotos[key];

    if (typeof existingPhoto === "string") {
      mergedPhotos[key] = existingPhoto;
    }
  }

  for (const key of PHOTO_KEYS) {
    const photo = incomingPhotos[key];

    if (photo === undefined) continue;

    if (photo === null || photo === "") {
      delete mergedPhotos[key];
      continue;
    }

    if (
      typeof photo !== "string" ||
      !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(photo)
    ) {
      throw new Error(`Invalid ${key} inspection photo.`);
    }

    if (photo.length > 5 * 1024 * 1024) {
      throw new Error(
        `${key} photo is too large after compression.`
      );
    }

    mergedPhotos[key] = photo;
  }

  return mergedPhotos;
}

// Convert stored JSON into a safe object.
function jsonObject(
  value: Prisma.JsonValue | null
): Record<string, unknown> {
  return isObject(value) ? value : {};
}

// Save the complete Job Card draft into six database columns.
function buildJobCardDatabaseData(
  draft: Record<string, unknown>
) {
  return {
    jobCardDetails: {
      customerEmail: draft.customerEmail ?? "",
      customerAddress: draft.customerAddress ?? "",
      transmission: draft.transmission ?? "",
      vin: draft.vin ?? "",

      // Keep labour and parts rows with the Job Card details.
      labourRows: draft.labourRows ?? [],
      partRows: draft.partRows ?? [],
    },

    workshopAssignment: {
      serviceAdvisor: draft.serviceAdvisor ?? "",
      assignedTechnician: draft.assignedTechnician ?? "",
      receivedDate: draft.receivedDate ?? "",
      expectedDelivery: draft.expectedDelivery ?? "",
    },

    inspectionData: {
      inspection: draft.inspection ?? {},
      inspectionNotes: draft.inspectionNotes ?? "",
      technicianObservations:
        draft.technicianObservations ?? "",
      additionalWork: draft.additionalWork ?? "",
    },

    customerApproval: {
      approvalStatus: draft.approvalStatus ?? "",
      approvalDate: draft.approvalDate ?? "",
      approvalNotes: draft.approvalNotes ?? "",
    },

    qualityCheck: {
      qualityChecks: draft.qualityChecks ?? {},
      qualityInspector: draft.qualityInspector ?? "",
      qualityRemarks: draft.qualityRemarks ?? "",
    },

    deliveryDetails: {
      deliveryDate: draft.deliveryDate ?? "",
      deliveredBy: draft.deliveredBy ?? "",
      customerReceivedVehicle:
        draft.customerReceivedVehicle ?? false,
      customerReceivedInvoice:
        draft.customerReceivedInvoice ?? false,
      nextServiceInfo: draft.nextServiceInfo ?? "",
    },
  };
}

// Reconstruct frontend JobCardDraft from database columns.
function buildJobCardDraft(booking: {
  jobCardDetails: Prisma.JsonValue | null;
  workshopAssignment: Prisma.JsonValue | null;
  inspectionData: Prisma.JsonValue | null;
  customerApproval: Prisma.JsonValue | null;
  qualityCheck: Prisma.JsonValue | null;
  deliveryDetails: Prisma.JsonValue | null;
}) {
  const details = jsonObject(booking.jobCardDetails);
  const workshop = jsonObject(booking.workshopAssignment);
  const inspection = jsonObject(booking.inspectionData);
  const approval = jsonObject(booking.customerApproval);
  const quality = jsonObject(booking.qualityCheck);
  const delivery = jsonObject(booking.deliveryDetails);

  return {
    customerEmail: details.customerEmail ?? "",
    customerAddress: details.customerAddress ?? "",
    transmission: details.transmission ?? "",
    vin: details.vin ?? "",
    labourRows: details.labourRows ?? [],
    partRows: details.partRows ?? [],

    serviceAdvisor: workshop.serviceAdvisor ?? "",
    assignedTechnician: workshop.assignedTechnician ?? "",
    receivedDate: workshop.receivedDate ?? "",
    expectedDelivery: workshop.expectedDelivery ?? "",

    inspection: inspection.inspection ?? {},
    inspectionNotes: inspection.inspectionNotes ?? "",
    technicianObservations:
      inspection.technicianObservations ?? "",
    additionalWork: inspection.additionalWork ?? "",

    approvalStatus: approval.approvalStatus ?? "",
    approvalDate: approval.approvalDate ?? "",
    approvalNotes: approval.approvalNotes ?? "",

    qualityChecks: quality.qualityChecks ?? {},
    qualityInspector: quality.qualityInspector ?? "",
    qualityRemarks: quality.qualityRemarks ?? "",

    deliveryDate: delivery.deliveryDate ?? "",
    deliveredBy: delivery.deliveredBy ?? "",
    customerReceivedVehicle:
      delivery.customerReceivedVehicle ?? false,
    customerReceivedInvoice:
      delivery.customerReceivedInvoice ?? false,
    nextServiceInfo: delivery.nextServiceInfo ?? "",
  };
}

// Existing photo GET API – unchanged.
export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { trackingCode } = await params;

    const booking = await prisma.serviceBooking.findUnique({
      where: { trackingCode },
      select: { jobCardPhotos: true },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Service booking not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      photos: booking.jobCardPhotos ?? {},
    });
  } catch (error) {
    console.error("Photo fetch error:", error);

    return NextResponse.json(
      { error: "Unable to load vehicle photos." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { trackingCode } = await params;

    if (!trackingCode) {
      return NextResponse.json(
        { error: "Tracking code is required." },
        { status: 400 }
      );
    }

    const body: unknown = await request.json();

    if (!isObject(body)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const allowedStatuses = [
      ...SERVICE_STATUS_FLOW,
      ...SERVICE_SPECIAL_STATUSES,
    ];

    if (
      body.status !== undefined &&
      (
        typeof body.status !== "string" ||
        !allowedStatuses.includes(body.status as never)
      )
    ) {
      return NextResponse.json(
        { error: "Invalid service status." },
        { status: 400 }
      );
    }

    const existingBooking =
      await prisma.serviceBooking.findUnique({
        where: { trackingCode },
        include: {
          vehicle: true,
          customer: true,
        },
      });

    if (!existingBooking) {
      return NextResponse.json(
        { error: "Service booking not found." },
        { status: 404 }
      );
    }

    // Vehicle updates
    const vehicleUpdate: {
      brand?: string;
      model?: string;
      fuelType?: string | null;
      registration?: string | null;
      kmRun?: number | null;
    } = {};

    if (body.vehicleBrand !== undefined) {
      if (
        typeof body.vehicleBrand !== "string" ||
        !body.vehicleBrand.trim()
      ) {
        return NextResponse.json(
          { error: "Valid vehicle brand is required." },
          { status: 400 }
        );
      }

      vehicleUpdate.brand = body.vehicleBrand.trim();
    }

    if (body.vehicleModel !== undefined) {
      if (
        typeof body.vehicleModel !== "string" ||
        !body.vehicleModel.trim()
      ) {
        return NextResponse.json(
          { error: "Valid vehicle model is required." },
          { status: 400 }
        );
      }

      vehicleUpdate.model = body.vehicleModel.trim();
    }

    if (body.fuelType !== undefined) {
      if (typeof body.fuelType !== "string") {
        return NextResponse.json(
          { error: "Invalid fuel type." },
          { status: 400 }
        );
      }

      vehicleUpdate.fuelType =
        body.fuelType.trim() || null;
    }

    if (body.registrationNumber !== undefined) {
      if (typeof body.registrationNumber !== "string") {
        return NextResponse.json(
          { error: "Invalid registration number." },
          { status: 400 }
        );
      }

      vehicleUpdate.registration =
        body.registrationNumber.trim().toUpperCase() || null;
    }

    if (body.kmRun !== undefined) {
      if (
        body.kmRun !== null &&
        (
          typeof body.kmRun !== "number" ||
          !Number.isInteger(body.kmRun) ||
          body.kmRun < 0
        )
      ) {
        return NextResponse.json(
          {
            error:
              "KM Run must be a non-negative whole number.",
          },
          { status: 400 }
        );
      }

      vehicleUpdate.kmRun = body.kmRun as number | null;
    }

    // Booking updates
    const bookingUpdate: Record<string, unknown> = {};

    const nullableStringFields = [
      "estimatedCompletionTime",
      "reportedComplaints",
      "adminRemarks",
      "overrideReason",
    ] as const;

    for (const field of nullableStringFields) {
      if (body[field] !== undefined) {
        if (
          body[field] !== null &&
          typeof body[field] !== "string"
        ) {
          return NextResponse.json(
            { error: `Invalid ${field}.` },
            { status: 400 }
          );
        }

        bookingUpdate[field] =
          typeof body[field] === "string"
            ? body[field].trim() || null
            : null;
      }
    }

    if (body.deliveryStatus !== undefined) {
      if (typeof body.deliveryStatus !== "string") {
        return NextResponse.json(
          { error: "Invalid delivery status." },
          { status: 400 }
        );
      }

      bookingUpdate.deliveryStatus = body.deliveryStatus;
    }

    // Number fields
    const numberFields = [
      "estimatedCost",
      "labourCost",
      "partsTotal",
    ] as const;

    for (const field of numberFields) {
      if (body[field] !== undefined) {
        bookingUpdate[field] = optionalNumber(body[field]);
      }
    }

    // Date fields
    const dateFields = [
      "estimatedDeliveryAt",
      "nextRecommendedServiceDate",
      "completedAt",
      "deliveredAt",
      "feedbackRequestedAt",
    ] as const;

    for (const field of dateFields) {
      if (body[field] !== undefined) {
        bookingUpdate[field] = optionalDate(body[field]);
      }
    }

    // Existing JSON fields
    const jsonFields = [
      "serviceItems",
      "billing",
      "invoiceHistory",
    ] as const;

    for (const field of jsonFields) {
      if (body[field] !== undefined) {
        bookingUpdate[field] =
          body[field] === null
            ? Prisma.JsonNull
            : body[field];
      }
    }

    // Professional Job Card JSON fields
    if (body.jobCardDraft !== undefined) {
      if (!isObject(body.jobCardDraft)) {
        return NextResponse.json(
          { error: "Invalid Job Card details." },
          { status: 400 }
        );
      }

      const jobCardData = buildJobCardDatabaseData(
        body.jobCardDraft
      );

      bookingUpdate.jobCardDetails =
        jobCardData.jobCardDetails as Prisma.InputJsonValue;

      bookingUpdate.workshopAssignment =
        jobCardData.workshopAssignment as Prisma.InputJsonValue;

      bookingUpdate.inspectionData =
        jobCardData.inspectionData as Prisma.InputJsonValue;

      bookingUpdate.customerApproval =
        jobCardData.customerApproval as Prisma.InputJsonValue;

      bookingUpdate.qualityCheck =
        jobCardData.qualityCheck as Prisma.InputJsonValue;

      bookingUpdate.deliveryDetails =
        jobCardData.deliveryDetails as Prisma.InputJsonValue;
    }

    // Six-angle vehicle photos – existing logic preserved.
    if (body.jobCardPhotos !== undefined) {
      const mergedPhotos = mergeJobCardPhotos(
        existingBooking.jobCardPhotos,
        body.jobCardPhotos
      );

      bookingUpdate.jobCardPhotos =
        mergedPhotos as Prisma.InputJsonValue;
    }

    if (body.feedbackToken !== undefined) {
      if (
        body.feedbackToken !== null &&
        typeof body.feedbackToken !== "string"
      ) {
        return NextResponse.json(
          { error: "Invalid feedback token." },
          { status: 400 }
        );
      }

      bookingUpdate.feedbackToken =
        body.feedbackToken || null;
    }

    // Status and completion handling
    const statusChanged =
      body.status !== undefined &&
      body.status !== existingBooking.status;

    const now = new Date();

    const isCompleted = body.status === "COMPLETED";
    const isDelivered = body.status === "DELIVERED";

    if (isCompleted || isDelivered) {
      if (
        body.completedAt === undefined &&
        !existingBooking.completedAt
      ) {
        bookingUpdate.completedAt = now;
      }
    }

    if (isDelivered) {
      if (
        body.deliveredAt === undefined &&
        !existingBooking.deliveredAt
      ) {
        bookingUpdate.deliveredAt = now;
      }

      if (body.deliveryStatus === undefined) {
        bookingUpdate.deliveryStatus = "Delivered";
      }

      if (
        !existingBooking.feedbackToken &&
        body.feedbackToken === undefined
      ) {
        bookingUpdate.feedbackToken = randomUUID();
      }

      if (
        !existingBooking.feedbackRequestedAt &&
        body.feedbackRequestedAt === undefined
      ) {
        const feedbackDate = new Date(now);
        feedbackDate.setDate(feedbackDate.getDate() + 2);

        bookingUpdate.feedbackRequestedAt = feedbackDate;
      }
    }

    // Database transaction
    const updatedBooking = await prisma.$transaction(
      async (tx) => {
        if (Object.keys(vehicleUpdate).length > 0) {
          await tx.vehicle.update({
            where: {
              id: existingBooking.vehicleId,
            },
            data: vehicleUpdate,
          });
        }

        if (body.status !== undefined) {
          bookingUpdate.status = body.status;
        }

        if (Object.keys(bookingUpdate).length > 0) {
          await tx.serviceBooking.update({
            where: {
              id: existingBooking.id,
            },
            data: bookingUpdate as never,
          });
        }

        if (statusChanged) {
          await tx.serviceStatusHistory.create({
            data: {
              trackingCode,
              status: body.status as string,
              remarks:
                typeof body.adminRemarks === "string"
                  ? body.adminRemarks.trim() || null
                  : null,
              updatedBy:
                typeof body.updatedBy === "string" &&
                body.updatedBy.trim()
                  ? body.updatedBy.trim()
                  : "Admin",
            },
          });
        }

        return tx.serviceBooking.findUniqueOrThrow({
          where: {
            id: existingBooking.id,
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
      }
    );

    // API response
    return NextResponse.json({
      success: true,

      service: {
        id: String(updatedBooking.id),
        trackingCode: updatedBooking.trackingCode,

        customerId: String(updatedBooking.customerId),
        customerName: updatedBooking.customer.name,
        whatsappNumber: updatedBooking.customer.whatsapp,

        vehicleBrand: updatedBooking.vehicle.brand,
        vehicleModel: updatedBooking.vehicle.model,

        carModel: `${updatedBooking.vehicle.brand} ${updatedBooking.vehicle.model}`,

        fuelType: updatedBooking.vehicle.fuelType ?? "",
        registrationNumber:
          updatedBooking.vehicle.registration ?? "",

        kmRun: updatedBooking.vehicle.kmRun ?? undefined,

        vehiclePhotos:
          updatedBooking.jobCardPhotos as
            | Record<string, string>
            | undefined,

        status: updatedBooking.status,
        servicesRequired: updatedBooking.servicesRequired,
        notes: updatedBooking.notes ?? "",
        whatsappConsent: updatedBooking.whatsappConsent,

        estimatedDeliveryAt:
          updatedBooking.estimatedDeliveryAt?.toISOString() ??
          undefined,

        nextRecommendedServiceDate:
          updatedBooking.nextRecommendedServiceDate?.toISOString() ??
          undefined,

        reportedComplaints:
          updatedBooking.reportedComplaints ?? undefined,

        estimatedCompletionTime:
          updatedBooking.estimatedCompletionTime ?? undefined,

        estimatedCost:
          updatedBooking.estimatedCost ?? undefined,

        labourCost:
          updatedBooking.labourCost ?? undefined,

        partsTotal:
          updatedBooking.partsTotal ?? undefined,

        adminRemarks:
          updatedBooking.adminRemarks ?? undefined,

        overrideReason:
          updatedBooking.overrideReason ?? undefined,

        deliveryStatus: updatedBooking.deliveryStatus,

        completedAt:
          updatedBooking.completedAt?.toISOString() ??
          undefined,

        deliveredAt:
          updatedBooking.deliveredAt?.toISOString() ??
          undefined,

        feedbackToken:
          updatedBooking.feedbackToken ?? undefined,

        feedbackRequestedAt:
          updatedBooking.feedbackRequestedAt?.toISOString() ??
          undefined,

        serviceItems:
          updatedBooking.serviceItems ?? undefined,

        billing:
          updatedBooking.billing ?? undefined,

        invoiceHistory:
          updatedBooking.invoiceHistory ?? undefined,

        // Reconstructed Job Card data from PostgreSQL.
        jobCardDraft: buildJobCardDraft(updatedBooking),

        statusHistory: updatedBooking.statusHistory.map(
          (log) => ({
            id: String(log.id),
            trackingCode: log.trackingCode,
            status: log.status,
            remarks: log.remarks ?? "",
            updatedBy: log.updatedBy,
            timestamp: log.timestamp.toISOString(),
          })
        ),

        createdAt: updatedBooking.createdAt.toISOString(),
        updatedAt: updatedBooking.updatedAt.toISOString(),
        createdByRole: updatedBooking.createdByRole,
      },
    });
  } catch (error) {
    console.error("Admin service update error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to update service booking.",
      },
      { status: 400 }
    );
  }
}