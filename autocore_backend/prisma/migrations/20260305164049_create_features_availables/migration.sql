-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "enabledFeatures" JSONB NOT NULL DEFAULT '[]';
