"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createPayout(formData: FormData) {
  const artistId = String(formData.get("artistId") || "");
  const amount = Number(formData.get("amount") || 0);
  const currency = String(formData.get("currency") || "USD");
  const period = String(formData.get("period") || "");
  const method = String(formData.get("method") || "");
  const note = String(formData.get("note") || "");
  const status = String(formData.get("status") || "Pending");

  if (!artistId || amount <= 0) {
    throw new Error("Artist and amount are required");
  }

  await prisma.payout.create({
    data: {
      artistId,
      amount,
      currency,
      period,
      method,
      note,
      status,
      paidAt: status === "Paid" ? new Date() : null,
    },
  });

  revalidatePath("/payouts");
  revalidatePath("/artists");
}

export async function updatePayoutStatus(id: string, status: string) {
  await prisma.payout.update({
    where: { id },
    data: {
      status,
      paidAt: status === "Paid" ? new Date() : null,
    },
  });

  revalidatePath("/payouts");
}

export async function deletePayout(id: string) {
  await prisma.payout.delete({
    where: { id },
  });

  revalidatePath("/payouts");
}
