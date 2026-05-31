"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function logout() {
  const cookieStore = await cookies();

  cookieStore.delete("luna_user_id");
  cookieStore.delete("luna_org_id");
  cookieStore.delete("luna_role");
  cookieStore.delete("luna_platform_role");

  redirect("/login");
}
