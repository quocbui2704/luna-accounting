import AppShell from "../components/AppShell";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import Link from "next/link";

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function PlatformPage() {
  const session = await getSession();

  if (!session.isPlatformAdmin) {
    redirect("/login");
  }

  const [
    organizations,
    users,
    artists,
    calculations,
    statements,
    payouts,
    reports,
  ] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      include: { memberships: true },
    }),
    prisma.user.findMany(),
    prisma.artist.findMany(),
    prisma.royaltyCalculation.findMany(),
    prisma.royaltyStatement.findMany({
      include: { artist: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payout.findMany(),
    prisma.reportImport.findMany({
      orderBy: { createdAt: "desc" },
      include: { organization: true },
    }),
  ]);

  const revenueProcessed = calculations.reduce((sum, item) => sum + item.grossRevenue, 0);
  const artistOwed = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const paid = payouts.filter((p) => p.status === "Paid").reduce((sum, p) => sum + p.amount, 0);
  const outstanding = artistOwed - paid;

  const clientRevenue = organizations
    .map((org) => {
      const orgRevenue = calculations
        .filter((item) => item.organizationId === org.id)
        .reduce((sum, item) => sum + item.grossRevenue, 0);

      return {
        id: org.id,
        name: org.name,
        plan: org.plan,
        status: org.status,
        revenue: orgRevenue,
        users: org.memberships.length,
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            SMG Platform Admin
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            Luna Platform Analytics
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">
            Monitor all client workspaces, revenue processed, statements, artists and payout exposure across Luna.
          </p>
        </div>

        <Link
          href="/platform/organizations"
          className="rounded-2xl bg-pink-500 px-5 py-3 text-sm font-black uppercase text-white hover:bg-pink-400"
        >
          Manage Clients
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Clients</div>
          <div className="mt-3 text-3xl font-black">{organizations.length}</div>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Users</div>
          <div className="mt-3 text-3xl font-black">{users.length}</div>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Artists</div>
          <div className="mt-3 text-3xl font-black">{artists.length}</div>
        </div>

        <div className="rounded-2xl border border-violet-400/10 bg-violet-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Revenue Processed</div>
          <div className="mt-3 text-3xl font-black text-pink-300">{money(revenueProcessed)}</div>
        </div>

        <div className="rounded-2xl border border-red-400/10 bg-red-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Outstanding</div>
          <div className="mt-3 text-3xl font-black">{money(outstanding)}</div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-black">Top Clients by Revenue</h2>
            <span className="text-sm text-white/35">{organizations.length} workspaces</span>
          </div>

          <div className="space-y-3">
            {clientRevenue.map((client, index) => (
              <div
                key={client.id}
                className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/25 p-4 md:grid-cols-[40px_1fr_120px_140px]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 text-sm font-black text-pink-300">
                  {index + 1}
                </div>

                <div>
                  <div className="font-black text-white">{client.name}</div>
                  <div className="mt-1 text-sm text-white/40">
                    {client.plan} · {client.status} · {client.users} users
                  </div>
                </div>

                <div>
                  <div className="text-xs uppercase text-white/30">Plan</div>
                  <div className="mt-1 font-black text-pink-300">{client.plan}</div>
                </div>

                <div className="text-right font-black text-white">
                  {money(client.revenue)}
                </div>
              </div>
            ))}

            {clientRevenue.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
                No clients yet.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <h2 className="text-xl font-black">System Totals</h2>

          <div className="mt-5 space-y-3">
            <div className="rounded-2xl bg-black/25 p-4">
              <div className="text-xs uppercase text-white/30">Reports Imported</div>
              <div className="mt-2 text-3xl font-black">{reports.length}</div>
            </div>

            <div className="rounded-2xl bg-black/25 p-4">
              <div className="text-xs uppercase text-white/30">Statements Generated</div>
              <div className="mt-2 text-3xl font-black text-pink-300">{statements.length}</div>
            </div>

            <div className="rounded-2xl bg-black/25 p-4">
              <div className="text-xs uppercase text-white/30">Payouts Created</div>
              <div className="mt-2 text-3xl font-black">{payouts.length}</div>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black">Recent Reports</h2>
          <Link href="/reports" className="text-sm font-bold text-pink-300 hover:underline">
            View Reports →
          </Link>
        </div>

        <div className="space-y-3">
          {reports.slice(0, 8).map((report) => (
            <div
              key={report.id}
              className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/25 p-4 md:grid-cols-[1fr_140px_120px_140px]"
            >
              <div>
                <div className="font-black">{report.fileName}</div>
                <div className="mt-1 text-sm text-white/40">
                  {report.organization?.name || "No workspace"} · {report.platform || "Unknown platform"}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Period</div>
                <div className="mt-1 font-black">{report.period || "-"}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Rows</div>
                <div className="mt-1 font-black">{report.totalRows}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Revenue</div>
                <div className="mt-1 font-black text-pink-300">{money(report.totalRevenue)}</div>
              </div>
            </div>
          ))}

          {reports.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
              No imported reports yet.
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
