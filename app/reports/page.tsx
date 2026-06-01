import AppShell from "../components/AppShell";
import Link from "next/link";
import { deleteReport } from "./actions";
import { prisma } from "@/lib/prisma";

function money(amount: number) {
  return `$${amount.toLocaleString()}`;
}

export default async function ReportsPage() {
  const [reports, calculations] = await Promise.all([
    prisma.reportImport.findMany({
      orderBy: { createdAt: "desc" },
      include: { rows: true },
    }),
    prisma.royaltyCalculation.findMany(),
  ]);

  const totalRevenue = reports.reduce((sum, item) => sum + item.totalRevenue, 0);
  const artistOwed = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const companyShare = calculations.reduce((sum, item) => sum + item.companyAmount, 0);

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Luna Reports
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            Reports
          </h1>

          <p className="mt-3 max-w-2xl text-white/45">
            Imported revenue reports, royalty calculations and unmatched rows.
          </p>
        </div>

        <Link
          href="/reports/upload"
          className="rounded-2xl bg-pink-500 px-5 py-3 text-sm font-black uppercase text-white hover:bg-pink-400"
        >
          Upload CSV
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Total Revenue</div>
          <div className="mt-3 text-3xl font-black">{money(totalRevenue)}</div>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Artist Owed</div>
          <div className="mt-3 text-3xl font-black text-pink-300">{money(artistOwed)}</div>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Company Share</div>
          <div className="mt-3 text-3xl font-black">{money(companyShare)}</div>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        {reports.map((report) => (
          <div key={report.id} className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">{report.fileName}</h2>
                <p className="mt-1 text-sm text-white/45">
                  {report.platform || "Unknown platform"} · {report.period || "No period"}
                </p>
              </div>

              <span className="rounded-full bg-pink-500/10 px-3 py-1 text-xs font-black text-pink-200">
                {report.status}
              </span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-4">
              <div className="rounded-2xl bg-black/25 p-3">
                <div className="text-xs uppercase text-white/30">Rows</div>
                <div className="mt-1 font-black">{report.totalRows}</div>
              </div>

              <div className="rounded-2xl bg-black/25 p-3">
                <div className="text-xs uppercase text-white/30">Matched</div>
                <div className="mt-1 font-black text-pink-300">{report.matchedRows}</div>
              </div>

              <div className="rounded-2xl bg-black/25 p-3">
                <div className="text-xs uppercase text-white/30">Unmatched</div>
                <div className="mt-1 font-black">{report.totalRows - report.matchedRows}</div>
              </div>

              <div className="rounded-2xl bg-black/25 p-3">
                <div className="text-xs uppercase text-white/30">Revenue</div>
                <div className="mt-1 font-black">{money(report.totalRevenue)}</div>
              </div>
            </div>
            <form
            action={async () => {
              "use server";
              await deleteReport(report.id);
            }}
          >
            <button className="mt-5 rounded-xl bg-red-500/10 px-4 py-3 text-xs font-black uppercase text-red-300 hover:bg-red-500/20">
              Delete Report
            </button>
          </form>
        </div>
        ))}

        {reports.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-white/35">
            No reports imported yet.
          </div>
        )}
      </div>
    </AppShell>
  );
}
