"use server";

import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { revalidatePath } from "next/cache";

export async function generateStatement(formData: FormData) {
  const artistId = String(formData.get("artistId") || "");
  const period = String(formData.get("period") || "");

  if (!artistId || !period) throw new Error("Artist and period are required");

  const artist = await prisma.artist.findUnique({
    where: { id: artistId },
    include: {
      splits: {
        include: {
          calculations: { include: { reportRow: true } },
        },
      },
      payouts: true,
    },
  });

  if (!artist) throw new Error("Artist not found");

  const calculations = artist.splits.flatMap((split) =>
    split.calculations.filter((calculation) => calculation.reportRow.period === period)
  );

  const grossRevenue = calculations.reduce((sum, item) => sum + item.grossRevenue, 0);
  const artistAmount = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const companyAmount = calculations.reduce((sum, item) => sum + item.companyAmount, 0);

  const paidAmount = artist.payouts
    .filter((payout) => payout.status === "Paid" && payout.period === period)
    .reduce((sum, item) => sum + item.amount, 0);

  const outstanding = artistAmount - paidAmount;

  await prisma.royaltyStatement.create({
    data: {
      artistId,
      period,
      grossRevenue,
      artistAmount,
      companyAmount,
      paidAmount,
      outstanding,
      currency: "USD",
      status: outstanding <= 0 ? "Paid" : "Draft",
    },
  });

  revalidatePath("/statements");
}

export async function recalculateStatement(statementId: string) {
  const session = await requireWorkspace();

  const statement = await prisma.royaltyStatement.findFirst({
    where: {
      id: statementId,
      ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
    },
  });

  if (!statement) {
    throw new Error("Statement not found");
  }

  const calculations = await prisma.royaltyCalculation.findMany({
    where: {
      ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
      split: {
        artistId: statement.artistId,
      },
      reportRow: {
        period: statement.period,
      },
    },
  });

  const grossRevenue = calculations.reduce((sum, item) => sum + item.grossRevenue, 0);
  const artistAmount = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const companyAmount = calculations.reduce((sum, item) => sum + item.companyAmount, 0);
  const outstanding = artistAmount - statement.paidAmount;

  await prisma.royaltyStatement.update({
    where: { id: statement.id },
    data: {
      grossRevenue,
      artistAmount,
      companyAmount,
      outstanding,
      status: outstanding <= 0 ? "Paid" : "Pending",
    },
  });

  revalidatePath(`/statements/${statement.id}`);
  revalidatePath("/statements");
}

export async function deleteStatement(id: string) {
  await prisma.royaltyStatement.delete({
    where: { id },
  });

  revalidatePath("/statements");
}
