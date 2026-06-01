"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireWorkspace } from "@/lib/auth/require-session";

export async function createRevenueSplit(formData: FormData) {
  const session = await requireWorkspace();

  const title = String(formData.get("title") || "");
  const artistId = String(formData.get("artistId") || "");
  const catalogAssetId = String(formData.get("catalogAssetId") || "") || null;
  const artistPercent = Number(formData.get("artistPercent") || 0);
  const companyPercent = Number(formData.get("companyPercent") || 0);
  const status = String(formData.get("status") || "Active");

  if (!title.trim() || !artistId) {
    throw new Error("Title and artist are required");
  }

  if (artistPercent + companyPercent !== 100) {
    throw new Error("Split total must be 100%");
  }

  const asset = catalogAssetId
    ? await prisma.catalogAsset.findUnique({ where: { id: catalogAssetId } })
    : null;

  await prisma.revenueSplit.create({
    data: {
      title: asset?.title || title,
      trackTitle: asset?.title || title,
      artistName: asset?.artistName || undefined,
      isrc: asset?.isrc || undefined,
      upc: asset?.upc || undefined,
      catalogAssetId,
      artistId,
      artistPercent,
      companyPercent,
      status,
      organizationId: session.organizationId,
    },
  });

  revalidatePath("/splits");
}

export async function deleteRevenueSplit(id: string) {
  await prisma.revenueSplit.delete({
    where: { id },
  });

  revalidatePath("/splits");
}

export async function updateRevenueSplitPercent(splitId: string, formData: FormData) {
  const session = await requireWorkspace();

  const artistPercent = Number(formData.get("artistPercent") || 0);
  const companyPercent = Number(formData.get("companyPercent") || 0);

  if (artistPercent < 0 || companyPercent < 0 || artistPercent + companyPercent <= 0) {
    throw new Error("Invalid split percentage");
  }

  const split = await prisma.revenueSplit.findFirst({
    where: {
      id: splitId,
      ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
    },
  });

  if (!split) {
    throw new Error("Split not found");
  }

  await prisma.revenueSplit.update({
    where: { id: split.id },
    data: {
      artistPercent,
      companyPercent,
    },
  });

  const calculations = await prisma.royaltyCalculation.findMany({
    where: {
      splitId: split.id,
      ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
    },
    include: { reportRow: true },
  });

  for (const calculation of calculations) {
    await prisma.royaltyCalculation.update({
      where: { id: calculation.id },
      data: {
        artistAmount: calculation.grossRevenue * (artistPercent / 100),
        companyAmount: calculation.grossRevenue * (companyPercent / 100),
      },
    });
  }

  const affectedPeriods = Array.from(
    new Set(calculations.map((item) => item.reportRow.period).filter(Boolean) as string[])
  );

  for (const period of affectedPeriods) {
    const artistCalcs = await prisma.royaltyCalculation.findMany({
      where: {
        ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
        split: { artistId: split.artistId },
        reportRow: { period },
      },
    });

    const statement = await prisma.royaltyStatement.findFirst({
      where: {
        ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
        artistId: split.artistId,
        period,
      },
    });

    if (!statement) continue;

    const grossRevenue = artistCalcs.reduce((sum, item) => sum + item.grossRevenue, 0);
    const artistAmount = artistCalcs.reduce((sum, item) => sum + item.artistAmount, 0);
    const companyAmount = artistCalcs.reduce((sum, item) => sum + item.companyAmount, 0);
    const outstanding = artistAmount - statement.paidAmount;

    await prisma.royaltyStatement.update({
      where: { id: statement.id },
      data: {
        grossRevenue,
        artistAmount,
        companyAmount,
        outstanding,
        status: outstanding <= 0 ? "Paid" : statement.status,
      },
    });
  }

  revalidatePath("/splits");
  revalidatePath("/reports");
  revalidatePath("/statements");
  revalidatePath("/payouts");
  revalidatePath("/");
}
