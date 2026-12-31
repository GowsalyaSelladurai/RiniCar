/*
  Warnings:

  - A unique constraint covering the columns `[feedbackToken]` on the table `ServiceBooking` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "ServiceBooking" ADD COLUMN     "adminRemarks" TEXT,
ADD COLUMN     "billing" JSONB,
ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "deliveryStatus" TEXT NOT NULL DEFAULT 'Pending',
ADD COLUMN     "estimatedCompletionTime" TEXT,
ADD COLUMN     "estimatedCost" DOUBLE PRECISION,
ADD COLUMN     "estimatedDeliveryAt" TIMESTAMP(3),
ADD COLUMN     "feedbackRequestedAt" TIMESTAMP(3),
ADD COLUMN     "feedbackToken" TEXT,
ADD COLUMN     "invoiceHistory" JSONB,
ADD COLUMN     "labourCost" DOUBLE PRECISION,
ADD COLUMN     "nextRecommendedServiceDate" TIMESTAMP(3),
ADD COLUMN     "overrideReason" TEXT,
ADD COLUMN     "partsTotal" DOUBLE PRECISION,
ADD COLUMN     "reportedComplaints" TEXT,
ADD COLUMN     "serviceItems" JSONB;

-- CreateTable
CREATE TABLE "ServiceStatusHistory" (
    "id" SERIAL NOT NULL,
    "trackingCode" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "remarks" TEXT,
    "updatedBy" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ServiceStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ServiceStatusHistory_trackingCode_idx" ON "ServiceStatusHistory"("trackingCode");

-- CreateIndex
CREATE INDEX "ServiceStatusHistory_timestamp_idx" ON "ServiceStatusHistory"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "ServiceBooking_feedbackToken_key" ON "ServiceBooking"("feedbackToken");

-- CreateIndex
CREATE INDEX "ServiceBooking_customerId_idx" ON "ServiceBooking"("customerId");

-- CreateIndex
CREATE INDEX "ServiceBooking_vehicleId_idx" ON "ServiceBooking"("vehicleId");

-- CreateIndex
CREATE INDEX "ServiceBooking_status_idx" ON "ServiceBooking"("status");

-- CreateIndex
CREATE INDEX "ServiceBooking_createdAt_idx" ON "ServiceBooking"("createdAt");

-- AddForeignKey
ALTER TABLE "ServiceStatusHistory" ADD CONSTRAINT "ServiceStatusHistory_trackingCode_fkey" FOREIGN KEY ("trackingCode") REFERENCES "ServiceBooking"("trackingCode") ON DELETE CASCADE ON UPDATE CASCADE;
