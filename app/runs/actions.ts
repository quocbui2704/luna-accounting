"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function runRoyaltyStatements(formData: FormData) {
  const period = String(formData.get("period") || "");

  if (!period.trim()) {
    throw new Error("Period is required");
  }

  const artists = await prisma.artist.findMany({
    include: {
      splits: {
        include: {
          calculations: {
            include: {
              reportRow: true,
            },
          },
        },
      },
      payouts: true,
    },
  });



  for (const artist of artists) {
    const calculations = artist.splits.flatMap((split) =>
      split.calculations.filter((calculation) => calculation.reportRow.period === period)
    );

    if (calculations.length === 0) continue;

    const grossRevenue = calculations.reduce((sum, item) => sum + item.grossRevenue, 0);
    const artistAmount = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
    const companyAmount = calculations.reduce((sum, item) => sum + item.companyAmount, 0);

    const paidAmount = artist.payouts
      .filter((payout) => payout.status === "Paid" && payout.period === period)
      .reduce((sum, item) => sum + item.amount, 0);

    const outstanding = artistAmount - paidAmount;

    await prisma.royaltyStatement.upsert({
      where: {
        artistId_period: {
          artistId: artist.id,
          period,
        },
      },
      update: {
        grossRevenue,
        artistAmount,
        companyAmount,
        paidAmount,
        outstanding,
        status: outstanding <= 0 ? "Paid" : "Draft",
      },
      create: {
        artistId: artist.id,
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


  }

  revalidatePath("/runs");
  revalidatePath("/statements");


}
