import { getSession } from "@/lib/auth/session";

export async function getWorkspace() {
  const session = await getSession();

  if (!session.organizationId && !session.isPlatformAdmin) {
    throw new Error("No organization selected");
  }

  return {
    organizationId: session.organizationId,
    isPlatformAdmin: session.isPlatformAdmin,
  };
}
