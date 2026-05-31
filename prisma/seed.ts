import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  ["DSP Revenue", "Income"],
  ["YouTube CMS Revenue", "Income"],
  ["Meta Revenue", "Income"],
  ["TikTok Revenue", "Income"],
  ["Artist Advance", "Expense"],
  ["Royalty Payout", "Expense"],
  ["Marketing", "Expense"],
  ["Payroll", "Expense"],
  ["Software", "Expense"],
  ["Hosting", "Expense"],
  ["Tax", "Expense"],
  ["Office", "Expense"],
];

async function main() {
  for (const [name, type] of categories) {
    await prisma.category.upsert({
      where: { id: name.toLowerCase().replaceAll(" ", "-") },
      update: {},
      create: {
        id: name.toLowerCase().replaceAll(" ", "-"),
        name,
        type,
      },
    });
  }

  console.log("Luna seed completed");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
