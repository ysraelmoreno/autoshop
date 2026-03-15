/*
  Warnings:

  - A unique constraint covering the columns `[tenantId,name,departmentId]` on the table `Role` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Role_tenantId_name_key";

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "departmentId" TEXT;

-- AlterTable
ALTER TABLE "Role" ADD COLUMN     "departmentId" TEXT;

-- AlterTable
ALTER TABLE "TenantMembership" ADD COLUMN     "departmentId" TEXT;

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Department_tenantId_isActive_idx" ON "Department"("tenantId", "isActive");

-- CreateIndex
CREATE INDEX "Department_tenantId_type_idx" ON "Department"("tenantId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "Department_tenantId_name_key" ON "Department"("tenantId", "name");

-- CreateIndex
CREATE INDEX "Employee_tenantId_departmentId_idx" ON "Employee"("tenantId", "departmentId");

-- CreateIndex
CREATE INDEX "Role_tenantId_departmentId_idx" ON "Role"("tenantId", "departmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Role_tenantId_name_departmentId_key" ON "Role"("tenantId", "name", "departmentId");
