import { prisma } from "@/lib/prisma";
import { getSession } from "./session";

export async function getCurrentOrgLabel() {
  const session = await getSession();

  if (session.isPlatformAdmin) {
    return {
      name: "Soul Music Group",
      subtitle: "Platform Admin",
    };
  }

  if (!session.userId || !session.organizationId) {
    return {
      name: "Luna",
      subtitle: "No workspace",
    };
  }

  const membership = await prisma.membership.findFirst({
    where: {
      userId: session.userId,
      organizationId: session.organizationId,
    },
    include: {
      organization: true,
    },
  });

  return {
    name: membership?.organization.name || "Client Workspace",
    subtitle: `${membership?.organization.plan || "Starter"} Plan · ${membership?.role || "User"}`,
  };
}
