"use server";

import { prisma } from "@/lib/prisma";
import { normalizeRevenueRows, parseCsv } from "@/lib/csv";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireWorkspace } from "@/lib/auth/require-session";

function norm(value?: string | null) {
  return String(value || "").trim().toLowerCase();
}

async function readReportText(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());

  const isUtf16Le =
    buffer.length >= 2 &&
    ((buffer[0] === 0xff && buffer[1] === 0xfe) ||
      buffer.includes(Buffer.from([0x00])));

  if (isUtf16Le) {
    return buffer.toString("utf16le").replace(/^\uFEFF/, "");
  }

  return buffer.toString("utf8").replace(/^\uFEFF/, "");
}

function normalizeTabExcel(text: string) {
  // Distributor exports sometimes use .xls extension but content is UTF-16 TSV.
  const firstLine = text.split(/\r?\n/)[0] || "";
  const looksTsv = firstLine.includes("\t");

  if (!looksTsv) return text;

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines
    .map((line) =>
      line
        .split("\t")
        .map((cell) => {
          const cleaned = cell.replace(/^"|"$/g, "").replace(/"/g, '""');
          return `"${cleaned}"`;
        })
        .join(",")
    )
    .join("\n");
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


async function findOrCreateAutoSplit(
  row: {
    title?: string | null;
    artist?: string | null;
    isrc?: string | null;
    upc?: string | null;
  },
  organizationId: string | null
) {
  const existing = await findSplit(
    {
      title: row.title || "",
      artist: row.artist || "",
      isrc: row.isrc || "",
      upc: row.upc || "",
    },
    organizationId
  );

  if (existing) return existing;

  const title = String(row.title || "Untitled").trim();
  const artistName = String(row.artist || "Unknown Artist").trim();
  const isrc = String(row.isrc || "").trim();
  const upc = String(row.upc || "").trim();

  // Avoid creating empty garbage splits if report row has no useful identity.
  if (!title && !isrc && !upc) return null;

  const existingArtists = await prisma.artist.findMany({
    where: organizationId ? { organizationId } : {},
  });

  let artist = existingArtists.find(
    (item) => norm(item.name) === norm(artistName)
  ) || null;

  if (!artist) {
    artist = await prisma.artist.create({
      data: {
        name: artistName,
        status: "Active",
        organizationId,
      } as any,
    });
  }

  const splitTitle = title || isrc || upc || "Untitled";

  return prisma.revenueSplit.create({
    data: {
      title: splitTitle,
      trackTitle: title,
      artistName,
      isrc,
      upc,
      artistId: artist.id,
      artistPercent: 80,
      companyPercent: 20,
      status: "Active",
      organizationId,
    } as any,
    include: { artist: true },
  });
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

  const text = normalizeTabExcel(await readReportText(file));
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

    const split = await findOrCreateAutoSplit(
      {
        title: reportRow.title || "",
        artist: reportRow.artist || "",
        isrc: reportRow.isrc || "",
        upc: reportRow.upc || "",
      },
      orgId
    );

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

  redirect("/reports?uploaded=1");
}
