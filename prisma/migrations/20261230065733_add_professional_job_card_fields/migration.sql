-- AlterTable
ALTER TABLE "ServiceBooking" ADD COLUMN     "customerApproval" JSONB,
ADD COLUMN     "deliveryDetails" JSONB,
ADD COLUMN     "inspectionData" JSONB,
ADD COLUMN     "jobCardDetails" JSONB,
ADD COLUMN     "qualityCheck" JSONB,
ADD COLUMN     "workshopAssignment" JSONB;
