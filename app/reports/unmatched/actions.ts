"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function assignSplitToRow(formData: FormData) {
  const rowId = String(formData.get("rowId") || "");
  const splitId = String(formData.get("splitId") || "");

  if (!rowId || !splitId) {
    throw new Error("Row and split are required");
  }

  const row = await prisma.reportRow.findUnique({
    where: { id: rowId },
  });

  const split = await prisma.revenueSplit.findUnique({
    where: { id: splitId },
  });

  if (!row || !split) {
    throw new Error("Row or split not found");
  }

  await prisma.royaltyCalculation.upsert({
    where: { reportRowId: row.id },
    update: {
      splitId: split.id,
      grossRevenue: row.revenue,
      artistAmount: row.revenue * (split.artistPercent / 100),
      companyAmount: row.revenue * (split.companyPercent / 100),
      currency: row.currency,
      status: "Pending Payout",
    },
    create: {
      reportRowId: row.id,
      splitId: split.id,
      grossRevenue: row.revenue,
      artistAmount: row.revenue * (split.artistPercent / 100),
      companyAmount: row.revenue * (split.companyPercent / 100),
      currency: row.currency,
      status: "Pending Payout",
    },
  });

  await prisma.reportRow.update({
    where: { id: row.id },
    data: { matchStatus: "Matched" },
  });

  await prisma.transaction.create({
    data: {
      type: "Income",
      amount: row.revenue,
      currency: row.currency,
      description: `${row.platform || "Revenue"} · ${row.title || "Untitled"}`,
      reference: row.reportId,
      status: "Completed",
    },
  });

  const reportRows = await prisma.reportRow.findMany({
    where: { reportId: row.reportId },
  });

  const matchedRows = reportRows.filter((r) => r.matchStatus === "Matched").length;

  await prisma.reportImport.update({
    where: { id: row.reportId },
    data: { matchedRows },
  });

  revalidatePath("/reports");
  revalidatePath("/reports/unmatched");
  revalidatePath("/transactions");
}
