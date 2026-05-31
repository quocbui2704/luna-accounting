import { cookies } from "next/headers";

export async function getSession() {
  const cookieStore = await cookies();

  const userId = cookieStore.get("luna_user_id")?.value || null;
  const organizationId = cookieStore.get("luna_org_id")?.value || null;
  const role = cookieStore.get("luna_role")?.value || null;
  const platformRole = cookieStore.get("luna_platform_role")?.value || null;

  return {
    userId,
    organizationId,
    role,
    platformRole,
    isPlatformAdmin: platformRole === "PlatformAdmin",
  };
}
