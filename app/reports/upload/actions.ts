"use server";

import { prisma } from "@/lib/prisma";
import { normalizeRevenueRows, parseCsv } from "@/lib/csv";
import { revalidatePath } from "next/cache";
import { requireWorkspace } from "@/lib/auth/require-session";

function norm(value?: string | null) {
  return String(value || "").trim().toLowerCase();
}

async function findSplit(
  row: {
    title?: string;
    artist?: string;
    isrc?: string;
    upc?: string;
  },
  organizationId: string | null
) {
  const splits = await prisma.revenueSplit.findMany({
    where: {
      status: "Active",
      ...(organizationId ? { organizationId } : {}),
    },
    include: { artist: true },
  });

  return (
    splits.find((s) => s.isrc && norm(s.isrc) === norm(row.isrc)) ||
    splits.find((s) => s.upc && norm(s.upc) === norm(row.upc)) ||
    splits.find(
      (s) =>
        norm(s.trackTitle || s.title) === norm(row.title) &&
        norm(s.artistName || s.artist.name) === norm(row.artist)
    ) ||
    null
  );
}

export async function uploadRevenueReport(formData: FormData) {
  const session = await requireWorkspace();
  const orgId = session.organizationId;

  const file = formData.get("file") as File | null;
  const platform = String(formData.get("platform") || "");
  const period = String(formData.get("period") || "");

  if (!file || file.size === 0) {
    throw new Error("CSV file is required");
  }

  const text = await file.text();
  const rawRows = parseCsv(text);
  const rows = normalizeRevenueRows(rawRows);

  let totalRevenue = 0;
  let matchedRows = 0;

  const report = await prisma.reportImport.create({
    data: {
      fileName: file.name,
      platform,
      period,
      totalRows: rows.length,
      totalRevenue: 0,
      matchedRows: 0,
      status: "Processing",
      organizationId: orgId,
    },
  });

  for (const row of rows) {
    const revenue = row.revenue;
    const streams = row.streams;
    const currency = row.currency || "USD";

    totalRevenue += revenue;

    const reportRow = await prisma.reportRow.create({
      data: {
        reportId: report.id,
        title: row.title || "",
        artist: row.artist || "",
        isrc: row.isrc || "",
        upc: row.upc || "",
        platform: row.platform || platform,
        country: row.country || "",
        streams,
        revenue,
        currency,
        period: row.period || period,
        organizationId: orgId,
      },
    });

    const split = await findSplit({
      title: reportRow.title || "",
      artist: reportRow.artist || "",
      isrc: reportRow.isrc || "",
      upc: reportRow.upc || "",
    }, orgId);

    if (split) {
      matchedRows += 1;

      await prisma.royaltyCalculation.create({
        data: {
          reportRowId: reportRow.id,
          splitId: split.id,
          grossRevenue: revenue,
          artistAmount: revenue * (split.artistPercent / 100),
          companyAmount: revenue * (split.companyPercent / 100),
          currency,
          status: "Pending Payout",
          organizationId: orgId,
        },
      });

      await prisma.reportRow.update({
        where: { id: reportRow.id },
        data: { matchStatus: "Matched" },
      });

      await prisma.transaction.create({
        data: {
          type: "Income",
          amount: revenue,
          currency,
          description: `${reportRow.platform || platform} revenue · ${reportRow.title || "Untitled"}`,
          reference: report.id,
          status: "Completed",
          organizationId: orgId,
        },
      });
    }
  }

  await prisma.reportImport.update({
    where: { id: report.id },
    data: {
      status: "Imported",
      totalRevenue,
      matchedRows,
    },
  });

  revalidatePath("/reports");
  revalidatePath("/reports/upload");
  revalidatePath("/transactions");
  revalidatePath("/");
}
