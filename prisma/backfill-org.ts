import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const org = await prisma.organization.upsert({
    where: { slug: "demo-label" },
    update: {},
    create: {
      name: "Demo Label",
      slug: "demo-label",
      plan: "Pro",
      status: "Active",
    },
  });

  await prisma.artist.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.catalogAsset.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.category.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.counterparty.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.transaction.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.reportImport.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.reportRow.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.royaltyCalculation.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.revenueSplit.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.payout.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });
  await prisma.royaltyStatement.updateMany({ where: { organizationId: null }, data: { organizationId: org.id } });

  console.log("Backfilled old data to org:", org.name, org.id);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
