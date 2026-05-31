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
