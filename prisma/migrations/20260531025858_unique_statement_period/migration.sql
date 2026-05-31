/*
  Warnings:

  - A unique constraint covering the columns `[artistId,period]` on the table `RoyaltyStatement` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "RoyaltyStatement_artistId_period_key" ON "RoyaltyStatement"("artistId", "period");
