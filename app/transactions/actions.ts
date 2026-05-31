"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createTransaction(formData: FormData) {
  const type = String(formData.get("type") || "Income");
  const amount = Number(formData.get("amount") || 0);
  const currency = String(formData.get("currency") || "USD");
  const description = String(formData.get("description") || "");
  const categoryId = String(formData.get("categoryId") || "") || null;
  const counterpartyName = String(formData.get("counterpartyName") || "").trim();

  if (!amount || amount <= 0) {
    throw new Error("Amount is required");
  }

  let counterpartyId: string | null = null;

  if (counterpartyName) {
    const counterparty = await prisma.counterparty.create({
      data: {
        name: counterpartyName,
        type: "Partner",
      },
    });

    counterpartyId = counterparty.id;
  }

  await prisma.transaction.create({
    data: {
      type,
      amount,
      currency,
      description,
      categoryId,
      counterpartyId,
      status: "Completed",
    },
  });

  revalidatePath("/transactions");
  revalidatePath("/");
}

export async function deleteTransaction(id: string) {
  await prisma.transaction.delete({
    where: { id },
  });

  revalidatePath("/transactions");
  revalidatePath("/");
}
