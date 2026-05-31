import AppShell from "@/app/components/AppShell";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function RevenueHealthPage() {
  const [reports, rows, calculations, catalogAssets] = await Promise.all([
    prisma.reportImport.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.reportRow.findMany(),
    prisma.royaltyCalculation.findMany(),
    prisma.catalogAsset.findMany(),
  ]);

  const totalRevenue = rows.reduce((sum, row) => sum + row.revenue, 0);
  const matchedRows = rows.filter((row) => row.matchStatus === "Matched");
  const matchedRevenue = matchedRows.reduce((sum, row) => sum + row.revenue, 0);
  const unmatchedRevenue = totalRevenue - matchedRevenue;
  const matchRate = rows.length ? (matchedRows.length / rows.length) * 100 : 0;

  const artistOwed = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const companyShare = calculations.reduce((sum, item) => sum + item.companyAmount, 0);
  const missingIsrc = catalogAssets.filter((asset) => !asset.isrc).length;
  const missingUpc = catalogAssets.filter((asset) => !asset.upc).length;

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Luna Revenue Health
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            Revenue Health
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">
            Monitor report matching coverage, unmatched revenue, catalog metadata quality and royalty calculation health.
          </p>
        </div>

        <Link href="/reports/unmatched" className="rounded-2xl bg-pink-500 px-5 py-3 text-sm font-black uppercase text-white hover:bg-pink-400">
          Fix Unmatched
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Match Rate</div>
          <div className="mt-3 text-4xl font-black text-pink-300">{matchRate.toFixed(1)}%</div>
          <div className="mt-2 text-sm text-white/40">{matchedRows.length} / {rows.length} rows</div>
        </div>

        <div className="rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Matched Revenue</div>
          <div className="mt-3 text-3xl font-black">{money(matchedRevenue)}</div>
        </div>

        <div className="rounded-2xl border border-red-400/10 bg-red-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Unmatched Revenue</div>
          <div className="mt-3 text-3xl font-black">{money(unmatchedRevenue)}</div>
        </div>

        <div className="rounded-2xl border border-violet-400/10 bg-violet-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Reports Imported</div>
          <div className="mt-3 text-3xl font-black">{reports.length}</div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <h2 className="text-xl font-black">Royalty Calculation</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl bg-black/25 p-4">
              <div className="text-xs uppercase text-white/30">Artist Owed</div>
              <div className="mt-2 text-3xl font-black text-pink-300">{money(artistOwed)}</div>
            </div>

            <div className="rounded-2xl bg-black/25 p-4">
              <div className="text-xs uppercase text-white/30">Company Share</div>
              <div className="mt-2 text-3xl font-black">{money(companyShare)}</div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <h2 className="text-xl font-black">Catalog Metadata Quality</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl bg-black/25 p-4">
              <div className="text-xs uppercase text-white/30">Missing ISRC</div>
              <div className="mt-2 text-3xl font-black text-yellow-300">{missingIsrc}</div>
            </div>

            <div className="rounded-2xl bg-black/25 p-4">
              <div className="text-xs uppercase text-white/30">Missing UPC</div>
              <div className="mt-2 text-3xl font-black text-yellow-300">{missingUpc}</div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
