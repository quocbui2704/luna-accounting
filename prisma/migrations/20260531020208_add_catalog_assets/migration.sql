-- CreateTable
CREATE TABLE "CatalogAsset" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "artistName" TEXT,
    "isrc" TEXT,
    "upc" TEXT,
    "platformId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "ownership" TEXT,
    "notes" TEXT,
    "artistId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CatalogAsset_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CatalogAsset" ADD CONSTRAINT "CatalogAsset_artistId_fkey" FOREIGN KEY ("artistId") REFERENCES "Artist"("id") ON DELETE SET NULL ON UPDATE CASCADE;
