import AppShell from "@/app/components/AppShell";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { createClientWorkspace } from "./actions";

export default async function OrganizationsPage() {
  const session = await getSession();

  if (!session.isPlatformAdmin) {
    redirect("/login");
  }

  const organizations = await prisma.organization.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      memberships: {
        include: { user: true },
      },
    },
  });

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          SMG Platform Admin
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Client Workspaces
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          Create and manage Luna client organizations. Each client has isolated data and its own owner account.
        </p>
      </div>

      <form
        action={createClientWorkspace}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-3"
      >
        <input name="orgName" placeholder="Client / Label name" required />

        <select name="plan" defaultValue="Pro">
          <option>Starter</option>
          <option>Pro</option>
          <option>Enterprise</option>
        </select>

        <input name="ownerName" placeholder="Owner name" />

        <input name="ownerEmail" type="email" placeholder="Owner email" required />

        <input name="password" placeholder="Temp password" defaultValue="123456" />

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          Create Client Account
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {organizations.map((org) => {
          const owner = org.memberships.find((m) => m.role === "OrgOwner");

          return (
            <div
              key={org.id}
              className="grid gap-4 rounded-3xl border border-pink-400/10 bg-white/[0.04] p-5 md:grid-cols-[1fr_160px_180px_220px]"
            >
              <div>
                <div className="text-xl font-black text-white">{org.name}</div>
                <div className="mt-1 text-sm text-white/40">
                  /{org.slug} · {org.memberships.length} users
                </div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Plan</div>
                <div className="mt-1 font-black text-pink-300">{org.plan}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Status</div>
                <div className="mt-1 font-black text-white">{org.status}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Owner</div>
                <div className="mt-1 text-sm font-bold text-white">
                  {owner?.user.email || "No owner"}
                </div>
              </div>
            </div>
          );
        })}

        {organizations.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 p-10 text-center text-white/35">
            No client workspaces yet.
          </div>
        )}
      </div>
    </AppShell>
  );
}
