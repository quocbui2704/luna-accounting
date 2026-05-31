"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createCatalogAsset(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const artistId = String(formData.get("artistId") || "") || null;
  const artistName = String(formData.get("artistName") || "").trim();
  const isrc = String(formData.get("isrc") || "").trim();
  const upc = String(formData.get("upc") || "").trim();
  const status = String(formData.get("status") || "Active");
  const ownership = String(formData.get("ownership") || "").trim();
  const notes = String(formData.get("notes") || "").trim();

  if (!title) throw new Error("Title is required");

  await prisma.catalogAsset.create({
    data: {
      title,
      artistId,
      artistName,
      isrc,
      upc,
      status,
      ownership,
      notes,
    },
  });

  revalidatePath("/catalog");
}

export async function deleteCatalogAsset(id: string) {
  await prisma.catalogAsset.delete({ where: { id } });
  revalidatePath("/catalog");
}
