import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash("123456", 10);
  const clientHash = await bcrypt.hash("123456", 10);

  await prisma.user.upsert({
    where: { email: "admin@smg.local" },
    update: {
      password: adminHash,
      role: "PlatformAdmin",
    },
    create: {
      name: "SMG Super Admin",
      email: "admin@smg.local",
      password: adminHash,
      role: "PlatformAdmin",
    },
  });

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

  const client = await prisma.user.upsert({
    where: { email: "owner@demo.local" },
    update: {
      password: clientHash,
      role: "User",
    },
    create: {
      name: "Demo Label Owner",
      email: "owner@demo.local",
      password: clientHash,
      role: "User",
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_organizationId: {
        userId: client.id,
        organizationId: org.id,
      },
    },
    update: {
      role: "OrgOwner",
    },
    create: {
      userId: client.id,
      organizationId: org.id,
      role: "OrgOwner",
    },
  });

  console.log("Seed complete");
  console.log("PlatformAdmin: admin@smg.local / 123456");
  console.log("ClientOwner: owner@demo.local / 123456");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
