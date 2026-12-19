-- CreateEnum
CREATE TYPE "VehicleDocType" AS ENUM ('NEXT_SERVICE', 'GREEN_CARD', 'TPL', 'TPL_PLUS', 'INSURANCE_POLICY', 'INSURANCE', 'TECHNICAL_INSPECTION', 'EURO_6', 'BATTERY_INSURANCE', 'ATP', 'FRC');

-- CreateEnum
CREATE TYPE "EmployeeDocType" AS ENUM ('DRIVING_LICENCE', 'CODE_95', 'TACHOGRAPH_CARD', 'EMPLOYMENT_CONTRACT');

-- CreateEnum
CREATE TYPE "LoadUnit" AS ENUM ('PLT', 'CL', 'KG', 'M3', 'FTL');

-- AlterTable
ALTER TABLE "Truck" DROP COLUMN "fuelPct",
ADD COLUMN     "maxPallets" INTEGER,
ADD COLUMN     "maxVolumeM3" DOUBLE PRECISION,
ADD COLUMN     "maxWeightKg" INTEGER,
ADD COLUMN     "refrigerated" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "birthDate" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Shipment" ADD COLUMN     "destinationCity" TEXT,
ADD COLUMN     "destinationCountry" TEXT,
ADD COLUMN     "destinationZip" TEXT,
ADD COLUMN     "originCity" TEXT,
ADD COLUMN     "originCountry" TEXT,
ADD COLUMN     "originZip" TEXT;

-- CreateTable
CREATE TABLE "VehicleDocument" (
    "id" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "type" "VehicleDocType" NOT NULL,
    "expiryDate" TIMESTAMP(3) NOT NULL,
    "documentNumber" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehicleDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmployeeDocument" (
    "id" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "type" "EmployeeDocType" NOT NULL,
    "expiryDate" TIMESTAMP(3),
    "documentNumber" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmployeeDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attachment" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vehicleDocumentId" TEXT,
    "employeeDocumentId" TEXT,

    CONSTRAINT "Attachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "AppSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "Load" (
    "id" TEXT NOT NULL,
    "shipmentId" TEXT NOT NULL,
    "truckId" TEXT,
    "unit" "LoadUnit" NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "weightKg" DOUBLE PRECISION,
    "volumeM3" DOUBLE PRECISION,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Load_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VehicleDocument_truckId_type_key" ON "VehicleDocument"("truckId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "EmployeeDocument_employeeId_type_key" ON "EmployeeDocument"("employeeId", "type");

-- CreateIndex
CREATE INDEX "Attachment_vehicleDocumentId_idx" ON "Attachment"("vehicleDocumentId");

-- CreateIndex
CREATE INDEX "Attachment_employeeDocumentId_idx" ON "Attachment"("employeeDocumentId");

-- CreateIndex
CREATE INDEX "Load_shipmentId_idx" ON "Load"("shipmentId");

-- CreateIndex
CREATE INDEX "Load_truckId_idx" ON "Load"("truckId");

-- AddForeignKey
ALTER TABLE "VehicleDocument" ADD CONSTRAINT "VehicleDocument_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployeeDocument" ADD CONSTRAINT "EmployeeDocument_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attachment" ADD CONSTRAINT "Attachment_vehicleDocumentId_fkey" FOREIGN KEY ("vehicleDocumentId") REFERENCES "VehicleDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attachment" ADD CONSTRAINT "Attachment_employeeDocumentId_fkey" FOREIGN KEY ("employeeDocumentId") REFERENCES "EmployeeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE SET NULL ON UPDATE CASCADE;

