"use server";

import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function createTeamMember(formData: FormData) {
  const session = await requireWorkspace();

  if (session.isPlatformAdmin || !session.organizationId) {
    throw new Error("Please login as a client workspace owner/admin");
  }

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const role = String(formData.get("role") || "Viewer");
  const password = String(formData.get("password") || "123456");

  if (!email) {
    throw new Error("Email is required");
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: name || email,
      password: hash,
      role: "User",
    },
    create: {
      name: name || email,
      email,
      password: hash,
      role: "User",
    },
  });

  await prisma.membership.upsert({
    where: {
      userId_organizationId: {
        userId: user.id,
        organizationId: session.organizationId,
      },
    },
    update: { role },
    create: {
      userId: user.id,
      organizationId: session.organizationId,
      role,
    },
  });

  revalidatePath("/settings/team");
}
