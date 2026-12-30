import { db } from "../../../../prisma/db";
import type { NextRequest } from "next/server";

const ALLOWED_STATUSES = [
  "Registered",
  "Vehicle Received",
  "Washing in Progress",
  "Completed",
  "Delivered",
] as const;

const ALLOWED_DAMAGE_AREAS = [
  "Front Bumper",
  "Rear Bumper",
  "Left Side",
  "Right Side",
  "Driver Door",
  "Passenger Door",
  "Left Mirror",
  "Right Mirror",
  "Bonnet",
  "Roof",
  "Boot",
  "Windshield / Glass",
  "Interior",
  "Other",
] as const;

type DamageInput = {
  area: string;
  description: string;
  photoUrl?: string;
};

export async function PATCH(
  request: NextRequest
) {
  try {
    const trackingCode = decodeURIComponent(
      request.nextUrl.pathname.split("/").pop() ?? ""
    ).trim();

    if (!trackingCode) {
      return Response.json(
        { ok: false, error: "Tracking code is required." },
        { status: 400 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;

    const newStatus =
      typeof body.newStatus === "string" ? body.newStatus : "";

    if (
      !ALLOWED_STATUSES.includes(
        newStatus as (typeof ALLOWED_STATUSES)[number]
      )
    ) {
      return Response.json(
        { ok: false, error: "Select a valid wash status." },
        { status: 400 }
      );
    }

    const adminName =
      typeof body.adminName === "string"
        ? body.adminName.trim()
        : "";

    if (!adminName || adminName.length > 120) {
      return Response.json(
        { ok: false, error: "Invalid admin name." },
        { status: 400 }
      );
    }

    const adminRemarks =
      typeof body.adminRemarks === "string"
        ? body.adminRemarks.trim() || null
        : null;

    const rawDamages = Array.isArray(body.preExistingDamages)
      ? body.preExistingDamages
      : [];

    if (rawDamages.length > 30) {
      return Response.json(
        { ok: false, error: "Too many damage entries." },
        { status: 400 }
      );
    }

    const damages: DamageInput[] = [];

    for (const item of rawDamages) {
      if (!item || typeof item !== "object") {
        return Response.json(
          { ok: false, error: "Invalid damage entry." },
          { status: 400 }
        );
      }

      const damage = item as Record<string, unknown>;

      const area =
        typeof damage.area === "string" ? damage.area.trim() : "";

      const description =
        typeof damage.description === "string"
          ? damage.description.trim()
          : "";

      const photoUrl =
        typeof damage.photoUrl === "string"
          ? damage.photoUrl.trim()
          : undefined;

      if (
        !ALLOWED_DAMAGE_AREAS.includes(
          area as (typeof ALLOWED_DAMAGE_AREAS)[number]
        ) ||
        !description ||
        description.length > 1000
      ) {
        return Response.json(
          { ok: false, error: "Invalid damage area or description." },
          { status: 400 }
        );
      }

      damages.push({
        area,
        description,
        photoUrl: photoUrl || undefined,
      });
    }

    const result = await db.transaction(async (tx) => {
      const bookings = await tx.orm.public.WashBooking.all();

      const existing = bookings.find(
        (booking) => booking.trackingCode === trackingCode
      );

      if (!existing) {
        return null;
      }

      const vehicleBrand =
        typeof body.vehicleBrand === "string"
          ? body.vehicleBrand.trim() || null
          : existing.vehicleBrand;

      const vehicleModel =
        typeof body.vehicleModel === "string"
          ? body.vehicleModel.trim() || null
          : existing.vehicleModel;

      const carModel =
        vehicleBrand && vehicleModel
          ? `${vehicleBrand} ${vehicleModel}`
          : existing.carModel;

      const fuelType =
        typeof body.fuelType === "string"
          ? body.fuelType.trim() || null
          : existing.fuelType;

      const registrationNumber =
        typeof body.registrationNumber === "string"
          ? body.registrationNumber.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") || null
          : existing.registrationNumber;

      const kmRun =
        typeof body.kmRun === "number" &&
        Number.isInteger(body.kmRun) &&
        body.kmRun >= 0
          ? body.kmRun
          : existing.kmRun;

      const updatedBooking =
        await tx.orm.public.WashBooking
          .where({ id: existing.id })
          .updateFirst({
            carModel,
            vehicleBrand,
            vehicleModel,
            fuelType,
            registrationNumber,
            kmRun,
            status: newStatus,
            adminRemarks,
          });

      if (!updatedBooking) {
        throw new Error("Wash booking update failed.");
      }

      await tx.orm.public.WashDamage
        .where({ bookingId: existing.id })
        .deleteAll();

      const savedDamages = [];

      for (const damage of damages) {
        const saved = await tx.orm.public.WashDamage.create({
          bookingId: existing.id,
          area: damage.area,
          description: damage.description,
          photoUrl: damage.photoUrl ?? null,
        });

        savedDamages.push(saved);
      }

      const savedHistory = await tx.orm.public.WashStatusHistory.all();

      const statusChanged = existing.status !== newStatus;

      if (statusChanged) {
        const newHistory =
          await tx.orm.public.WashStatusHistory.create({
            bookingId: existing.id,
            trackingCode,
            status: newStatus,
            remarks: adminRemarks,
            updatedBy: adminName,
          });

        savedHistory.push(newHistory);
      }

      return {
        booking: updatedBooking,
        damages: savedDamages,
        statusHistory: savedHistory
          .filter((log) => log.bookingId === existing.id)
          .sort(
            (a, b) =>
              new Date(a.timestamp).getTime() -
              new Date(b.timestamp).getTime()
          ),
      };
    });

    if (!result) {
      return Response.json(
        { ok: false, error: "Wash booking not found in database." },
        { status: 404 }
      );
    }

    return Response.json({
      ok: true,
      booking: {
        ...result,
        booking: {
          ...result.booking,
          estimatedCost:
            result.booking.estimatedCost === null
              ? null
              : result.booking.estimatedCost.toString(),
        },
      },
    });
  } catch (error) {
    console.error("Wash booking update failed:", error);

    return Response.json(
      {
        ok: false,
        error: "Unable to update wash booking. Please try again.",
      },
      { status: 500 }
    );
  }
}