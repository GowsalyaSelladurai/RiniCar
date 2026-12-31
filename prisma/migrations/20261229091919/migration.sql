/*
  Warnings:

  - You are about to drop the `ThirdPartyOrder` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `WashBooking` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `WashStatusHistory` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "WashBooking" DROP CONSTRAINT "WashBooking_customerId_fkey";

-- DropForeignKey
ALTER TABLE "WashBooking" DROP CONSTRAINT "WashBooking_vehicleId_fkey";

-- DropForeignKey
ALTER TABLE "WashStatusHistory" DROP CONSTRAINT "WashStatusHistory_trackingCode_fkey";

-- AlterTable
ALTER TABLE "ServiceBooking" ADD COLUMN     "jobCardPhotos" JSONB;

-- DropTable
DROP TABLE "ThirdPartyOrder";

-- DropTable
DROP TABLE "WashBooking";

-- DropTable
DROP TABLE "WashStatusHistory";
