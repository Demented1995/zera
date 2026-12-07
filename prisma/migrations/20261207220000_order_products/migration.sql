ALTER TYPE "MirrorStatus" ADD VALUE IF NOT EXISTS 'PREPARATION';
ALTER TYPE "MirrorStatus" ADD VALUE IF NOT EXISTS 'SPEC_SENT';
ALTER TYPE "MirrorStatus" ADD VALUE IF NOT EXISTS 'ASSEMBLY_QUEUE';

ALTER TABLE "CustomerOrderLine" ADD COLUMN "itemType" TEXT NOT NULL DEFAULT 'configured';
ALTER TABLE "CustomerOrderLine" ADD COLUMN "counterparties" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "CustomerOrderLine" ADD COLUMN "collector" TEXT NOT NULL DEFAULT '';
ALTER TABLE "CustomerOrderLine" ADD COLUMN "handover" TEXT NOT NULL DEFAULT '';
ALTER TABLE "CustomerOrderLine" ADD COLUMN "packaging" TEXT NOT NULL DEFAULT '';
ALTER TABLE "CustomerOrderLine" ADD COLUMN "heightMm" INTEGER;
ALTER TABLE "CustomerOrderLine" ADD COLUMN "widthMm" INTEGER;
ALTER TABLE "CustomerOrderLine" ADD COLUMN "priceProduct" DECIMAL(12,2);
ALTER TABLE "CustomerOrderLine" ADD COLUMN "priceInstallation" DECIMAL(12,2);
ALTER TABLE "CustomerOrderLine" ADD COLUMN "priceClimbing" DECIMAL(12,2);
ALTER TABLE "CustomerOrderLine" ADD COLUMN "priceOther" DECIMAL(12,2);
ALTER TABLE "CustomerOrderLine" ADD COLUMN "itemComment" TEXT NOT NULL DEFAULT '';
ALTER TABLE "CustomerOrderLine" ADD COLUMN "installComment" TEXT NOT NULL DEFAULT '';
ALTER TABLE "CustomerOrderLine" ADD COLUMN "configuratorLink" TEXT NOT NULL DEFAULT '';
ALTER TABLE "CustomerOrderLine" ADD COLUMN "specJson" JSONB;
