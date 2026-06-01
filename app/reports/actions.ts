"use server";

import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { revalidatePath } from "next/cache";

export async function deleteReport(reportId: string) {
  const session = await requireWorkspace();

  const report = await prisma.reportImport.findFirst({
    where: {
      id: reportId,
      ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
    },
    include: {
      rows: {
        select: { id: true },
      },
    },
  });

  if (!report) {
    throw new Error("Report not found or not allowed");
  }

  const rowIds = report.rows.map((row) => row.id);

  if (rowIds.length > 0) {
    await prisma.royaltyCalculation.deleteMany({
      where: {
        reportRowId: { in: rowIds },
        ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
      },
    });

    await prisma.reportRow.deleteMany({
      where: {
        id: { in: rowIds },
        ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
      },
    });
  }

  await prisma.transaction.deleteMany({
    where: {
      reference: report.id,
      ...(session.isPlatformAdmin ? {} : { organizationId: session.organizationId }),
    },
  });

  await prisma.reportImport.delete({
    where: { id: report.id },
  });

  revalidatePath("/reports");
  revalidatePath("/reports/upload");
  revalidatePath("/reports/unmatched");
  revalidatePath("/reports/health");
  revalidatePath("/transactions");
  revalidatePath("/");
}
