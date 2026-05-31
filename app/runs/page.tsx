import AppShell from "../components/AppShell";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { runRoyaltyStatements } from "./actions";

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function RunsPage() {
  const [reports, rows, calculations, statements] = await Promise.all([
    prisma.reportImport.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.reportRow.findMany(),
    prisma.royaltyCalculation.findMany(),
    prisma.royaltyStatement.findMany({
      orderBy: { createdAt: "desc" },
      include: { artist: true },
    }),
  ]);

  const periods = Array.from(
    new Set([
      ...rows.map((row) => row.period).filter(Boolean),
      ...reports.map((report) => report.period).filter(Boolean),
      ...statements.map((statement) => statement.period).filter(Boolean),
    ] as string[])
  ).sort().reverse();

  const totalGross = calculations.reduce((sum, item) => sum + item.grossRevenue, 0);
  const totalArtist = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const totalCompany = calculations.reduce((sum, item) => sum + item.companyAmount, 0);

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Luna Royalty Runs
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            Royalty Runs
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">
            Run period-based royalty processing and generate statements for all artists with matched revenue.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Gross Revenue</div>
          <div className="mt-3 text-3xl font-black">{money(totalGross)}</div>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Artist Share</div>
          <div className="mt-3 text-3xl font-black text-pink-300">{money(totalArtist)}</div>
        </div>

        <div className="rounded-2xl border border-violet-400/10 bg-violet-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Company Share</div>
          <div className="mt-3 text-3xl font-black">{money(totalCompany)}</div>
        </div>

        <div className="rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Statements</div>
          <div className="mt-3 text-3xl font-black">{statements.length}</div>
        </div>
      </div>

      <form
        action={runRoyaltyStatements}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-3"
      >
        <select name="period" defaultValue="" required>
          <option value="">Choose Period</option>
          {periods.map((period) => (
            <option key={period} value={period}>
              {period}
            </option>
          ))}
        </select>

        <input name="period" placeholder="Or type period: 2026-05" />

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          Run Royalty Calculation
        </button>
      </form>

      <section className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">Generated Statements</h2>

          <Link href="/statements" className="text-sm font-bold text-pink-300 hover:underline">
            View Statements →
          </Link>
        </div>

        <div className="space-y-3">
          {statements.slice(0, 10).map((statement) => (
            <Link
              key={statement.id}
              href={`/statements/${statement.id}`}
              className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/25 p-4 transition hover:bg-pink-500/10 md:grid-cols-[1fr_120px_140px_140px]"
            >
              <div>
                <div className="font-black">{statement.artist.name}</div>
                <div className="mt-1 text-sm text-white/40">Period {statement.period}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Status</div>
                <div className="mt-1 font-black">{statement.status}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Artist</div>
                <div className="mt-1 font-black text-pink-300">{money(statement.artistAmount, statement.currency)}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Outstanding</div>
                <div className="mt-1 font-black">{money(statement.outstanding, statement.currency)}</div>
              </div>
            </Link>
          ))}

          {statements.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
              No statements generated yet.
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
