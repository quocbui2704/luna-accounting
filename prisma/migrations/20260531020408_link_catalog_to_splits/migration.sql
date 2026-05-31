-- AlterTable
ALTER TABLE "RevenueSplit" ADD COLUMN     "catalogAssetId" TEXT;

-- AddForeignKey
ALTER TABLE "RevenueSplit" ADD CONSTRAINT "RevenueSplit_catalogAssetId_fkey" FOREIGN KEY ("catalogAssetId") REFERENCES "CatalogAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;
