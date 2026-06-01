import AppShell from "@/app/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { createTeamMember } from "./actions";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function TeamPage() {
  const session = await requireWorkspace();

  if (session.isPlatformAdmin || !session.organizationId) {
    redirect("/platform");
  }

  const [memberships, artists] = await Promise.all([
    prisma.membership.findMany({
      where: { organizationId: session.organizationId },
      orderBy: { createdAt: "desc" },
      include: { user: true },
    }),
    prisma.artist.findMany({
      where: { organizationId: session.organizationId },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AppShell>
      <div>
        <Link href="/settings" className="text-sm font-bold text-pink-300 hover:underline">
          ← Back to Settings
        </Link>

        <div className="mt-5 text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Workspace Settings
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Team Management
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          Add finance, manager, viewer or artist users to this client workspace.
        </p>
      </div>

      <form
        action={createTeamMember}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-5"
      >
        <input name="name" placeholder="Name" />
        <input name="email" type="email" placeholder="Email" required />

        <select name="role" defaultValue="Viewer">
          <option>OrgAdmin</option>
          <option>Finance</option>
          <option>Manager</option>
          <option>Viewer</option>
          <option>Artist</option>
        </select>

        <input name="password" placeholder="Temp password" defaultValue="123456" />

        <select name="artistId" defaultValue="">
          <option value="">Linked Artist</option>
          {artists.map((artist) => (
            <option key={artist.id} value={artist.id}>
              {artist.name}
            </option>
          ))}
        </select>

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          Create User
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {memberships.map((membership) => (
          <div
            key={membership.id}
            className="grid gap-4 rounded-3xl border border-pink-400/10 bg-white/[0.04] p-5 md:grid-cols-[1fr_180px_200px]"
          >
            <div>
              <div className="text-xl font-black text-white">
                {membership.user.name || membership.user.email}
              </div>
              <div className="mt-1 text-sm text-white/40">
                {membership.user.email}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase text-white/30">Workspace Role</div>
              <div className="mt-1 font-black text-pink-300">{membership.role}</div>
            </div>

            <div>
              <div className="text-xs uppercase text-white/30">Platform Role</div>
              <div className="mt-1 font-black text-white">{membership.user.role}</div>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
