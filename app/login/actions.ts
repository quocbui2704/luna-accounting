"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  const email = String(formData.get("email") || "").toLowerCase().trim();
  const password = String(formData.get("password") || "");

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      memberships: {
        include: { organization: true },
      },
    },
  });

  if (!user) {
    redirect("/login?error=1");
  }

  const ok = await bcrypt.compare(password, user.password);

  if (!ok) {
    redirect("/login?error=1");
  }

  const cookieStore = await cookies();

  cookieStore.set("luna_user_id", user.id, { path: "/" });
  cookieStore.set("luna_platform_role", user.role, { path: "/" });

  if (user.role === "PlatformAdmin") {
    redirect("/platform");
  }

  const membership = user.memberships[0];

  if (!membership) {
    redirect("/login?error=no_workspace");
  }

  cookieStore.set("luna_org_id", membership.organizationId, { path: "/" });
  cookieStore.set("luna_role", membership.role, { path: "/" });

  if (membership.role === "Artist") {
    redirect("/portal");
  }

  redirect("/");
}

export async function logout() {
  const cookieStore = await cookies();

  cookieStore.delete("luna_user_id");
  cookieStore.delete("luna_org_id");
  cookieStore.delete("luna_role");
  cookieStore.delete("luna_platform_role");

  redirect("/login");
}
