"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { requireWorkspace } from "@/lib/auth/require-session";

export async function createArtist(formData: FormData) {
  const session = await requireWorkspace();

  const name = String(formData.get("name") || "");
  const email = String(formData.get("email") || "");
  const country = String(formData.get("country") || "");
  const status = String(formData.get("status") || "Active");
  const notes = String(formData.get("notes") || "");

  if (!name.trim()) {
    throw new Error("Artist name is required");
  }

  await prisma.artist.create({
    data: {
      name,
      email,
      country,
      status,
      notes,
      organizationId: session.organizationId,
    },
  });

  revalidatePath("/artists");
  revalidatePath("/");
}

export async function deleteArtist(id: string) {
  await prisma.artist.delete({
    where: { id },
  });

  revalidatePath("/artists");
  revalidatePath("/");
}
