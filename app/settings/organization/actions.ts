"use server";

import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateOrganizationSettings(formData: FormData) {
  const session = await requireWorkspace();

  if (session.isPlatformAdmin || !session.organizationId) {
    redirect("/platform");
  }

  const name = String(formData.get("name") || "").trim();
  const website = String(formData.get("website") || "").trim();
  const logoUrl = String(formData.get("logoUrl") || "").trim();
  const primaryColor = String(formData.get("primaryColor") || "#EC4899").trim();
  const currency = String(formData.get("currency") || "USD").trim();
  const timezone = String(formData.get("timezone") || "UTC").trim();

  await prisma.organization.update({
    where: { id: session.organizationId },
    data: {
      name,
      website,
      logoUrl,
      primaryColor,
      currency,
      timezone,
    },
  });

  revalidatePath("/settings/organization");
  revalidatePath("/");
}
