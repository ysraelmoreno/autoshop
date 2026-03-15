-- AlterTable
ALTER TABLE "ServiceOrder" ADD COLUMN     "approvalChannel" TEXT,
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedBy" TEXT,
ADD COLUMN     "attachments" JSONB,
ADD COLUMN     "complaint" TEXT,
ADD COLUMN     "createdByEmployeeId" TEXT,
ADD COLUMN     "discount" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "expectedDeliveryAt" TIMESTAMP(3),
ADD COLUMN     "fuelLevel" TEXT,
ADD COLUMN     "initialDiagnosis" TEXT,
ADD COLUMN     "inspection" JSONB,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "odometer" INTEGER,
ADD COLUMN     "requestedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "ServiceOrderItem" ADD COLUMN     "productId" TEXT,
ADD COLUMN     "serviceId" TEXT;

-- CreateTable
CREATE TABLE "ServiceCatalogEntry" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "defaultPrice" DOUBLE PRECISION NOT NULL,
    "category" TEXT,
    "estimatedMinutes" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceCatalogEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductCatalogEntry" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sku" TEXT,
    "defaultPrice" DOUBLE PRECISION NOT NULL,
    "category" TEXT,
    "brand" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductCatalogEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ServiceCatalogEntry_tenantId_isActive_idx" ON "ServiceCatalogEntry"("tenantId", "isActive");

-- CreateIndex
CREATE INDEX "ProductCatalogEntry_tenantId_isActive_idx" ON "ProductCatalogEntry"("tenantId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "ProductCatalogEntry_tenantId_sku_key" ON "ProductCatalogEntry"("tenantId", "sku");
