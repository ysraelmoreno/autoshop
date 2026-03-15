/*
  Warnings:

  - A unique constraint covering the columns `[tenantId,code]` on the table `ServiceOrder` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `code` to the `ServiceOrder` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ServiceOrder" ADD COLUMN     "code" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ServiceOrder_tenantId_code_key" ON "ServiceOrder"("tenantId", "code");
