-- AlterTable
ALTER TABLE "RevenueSplit" ADD COLUMN     "artistName" TEXT,
ADD COLUMN     "isrc" TEXT,
ADD COLUMN     "trackTitle" TEXT,
ADD COLUMN     "upc" TEXT;

-- CreateTable
CREATE TABLE "ReportImport" (
    "id" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "platform" TEXT,
    "period" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Imported',
    "totalRevenue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalRows" INTEGER NOT NULL DEFAULT 0,
    "matchedRows" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReportImport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportRow" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "title" TEXT,
    "artist" TEXT,
    "isrc" TEXT,
    "upc" TEXT,
    "platform" TEXT,
    "country" TEXT,
    "streams" INTEGER,
    "revenue" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "period" TEXT,
    "matchStatus" TEXT NOT NULL DEFAULT 'Unmatched',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReportRow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoyaltyCalculation" (
    "id" TEXT NOT NULL,
    "reportRowId" TEXT NOT NULL,
    "splitId" TEXT NOT NULL,
    "grossRevenue" DOUBLE PRECISION NOT NULL,
    "artistAmount" DOUBLE PRECISION NOT NULL,
    "companyAmount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" TEXT NOT NULL DEFAULT 'Pending Payout',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RoyaltyCalculation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RoyaltyCalculation_reportRowId_key" ON "RoyaltyCalculation"("reportRowId");

-- AddForeignKey
ALTER TABLE "ReportRow" ADD CONSTRAINT "ReportRow_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "ReportImport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoyaltyCalculation" ADD CONSTRAINT "RoyaltyCalculation_reportRowId_fkey" FOREIGN KEY ("reportRowId") REFERENCES "ReportRow"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoyaltyCalculation" ADD CONSTRAINT "RoyaltyCalculation_splitId_fkey" FOREIGN KEY ("splitId") REFERENCES "RevenueSplit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
