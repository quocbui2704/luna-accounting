"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createClientWorkspace(formData: FormData) {
  const session = await getSession();

  if (!session.isPlatformAdmin) {
    redirect("/login");
  }

  const orgName = String(formData.get("orgName") || "").trim();
  const plan = String(formData.get("plan") || "Starter");
  const ownerName = String(formData.get("ownerName") || "").trim();
  const ownerEmail = String(formData.get("ownerEmail") || "").toLowerCase().trim();
  const password = String(formData.get("password") || "123456");

  if (!orgName || !ownerEmail) {
    throw new Error("Organization name and owner email are required");
  }

  const slug = slugify(orgName);
  const hash = await bcrypt.hash(password, 10);

  const org = await prisma.organization.upsert({
    where: { slug },
    update: {
      name: orgName,
      plan,
      status: "Active",
    },
    create: {
      name: orgName,
      slug,
      plan,
      status: "Active",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {
      name: ownerName || ownerEmail,
      password: hash,
      role: "User",
    },
    create: {
      name: ownerName || ownerEmail,
      email: ownerEmail,
      password: hash,
      role: "User",
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_organizationId: {
        userId: user.id,
        organizationId: org.id,
      },
    },
    update: {
      role: "OrgOwner",
    },
    create: {
      userId: user.id,
      organizationId: org.id,
      role: "OrgOwner",
    },
  });

  revalidatePath("/platform/organizations");
}
