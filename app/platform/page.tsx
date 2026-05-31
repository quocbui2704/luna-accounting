import AppShell from "../components/AppShell";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function PlatformPage() {
  const session = await getSession();

  if (!session.isPlatformAdmin) {
    redirect("/login");
  }

  const [organizations, users] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      include: { memberships: true },
    }),
    prisma.user.findMany(),
  ]);

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          SMG Platform Admin
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Luna Platform
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          Manage all client workspaces, users and SaaS operations.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Clients</div>
          <div className="mt-3 text-3xl font-black">{organizations.length}</div>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Users</div>
          <div className="mt-3 text-3xl font-black">{users.length}</div>
        </div>

        <Link
          href="/platform/organizations"
          className="rounded-2xl border border-pink-400/10 bg-pink-500/10 p-5 transition hover:bg-pink-500/20"
        >
          <div className="text-xs font-bold uppercase text-pink-300">Manage</div>
          <div className="mt-3 text-2xl font-black">Organizations →</div>
        </Link>
      </div>
    </AppShell>
  );
}
