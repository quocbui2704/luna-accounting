import { getSession } from "./session";
import { redirect } from "next/navigation";

export async function requireSession() {
  const session = await getSession();

  if (!session.userId) {
    redirect("/login");
  }

  return session;
}

export async function requireWorkspace() {
  const session = await requireSession();

  if (!session.organizationId && !session.isPlatformAdmin) {
    redirect("/login?error=no_workspace");
  }

  return session;
}
