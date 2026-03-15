-- CreateTable
CREATE TABLE "FinancialEntry" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "paymentMethod" TEXT,
    "status" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),
    "serviceOrderId" TEXT,
    "departmentId" TEXT,
    "branchId" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinancialEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FinancialEntry_tenantId_type_idx" ON "FinancialEntry"("tenantId", "type");

-- CreateIndex
CREATE INDEX "FinancialEntry_tenantId_status_idx" ON "FinancialEntry"("tenantId", "status");

-- CreateIndex
CREATE INDEX "FinancialEntry_tenantId_dueDate_idx" ON "FinancialEntry"("tenantId", "dueDate");

-- CreateIndex
CREATE INDEX "FinancialEntry_tenantId_serviceOrderId_idx" ON "FinancialEntry"("tenantId", "serviceOrderId");
