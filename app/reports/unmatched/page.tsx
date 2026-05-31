import AppShell from "@/app/components/AppShell";
import { prisma } from "@/lib/prisma";
import { assignSplitToRow } from "./actions";

export default async function UnmatchedRowsPage() {
  const [rows, splits] = await Promise.all([
    prisma.reportRow.findMany({
      where: { matchStatus: "Unmatched" },
      orderBy: { createdAt: "desc" },
      include: { report: true },
    }),
    prisma.revenueSplit.findMany({
      where: { status: "Active" },
      orderBy: { createdAt: "desc" },
      include: { artist: true },
    }),
  ]);

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Matching Engine
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Unmatched Rows
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          Assign imported report rows to an existing revenue split. Luna will calculate artist and company share automatically.
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {rows.map((row) => (
          <div
            key={row.id}
            className="rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5"
          >
            <div className="grid gap-4 md:grid-cols-[1fr_280px]">
              <div>
                <h2 className="text-xl font-black text-white">
                  {row.title || "Untitled"}
                </h2>

                <p className="mt-1 text-sm text-white/45">
                  {row.artist || "No artist"} · {row.platform || row.report.platform || "Unknown platform"}
                </p>

                <div className="mt-4 grid gap-3 md:grid-cols-5">
                  <div className="rounded-2xl bg-black/25 p-3">
                    <div className="text-xs uppercase text-white/30">ISRC</div>
                    <div className="mt-1 text-sm text-white">{row.isrc || "-"}</div>
                  </div>

                  <div className="rounded-2xl bg-black/25 p-3">
                    <div className="text-xs uppercase text-white/30">UPC</div>
                    <div className="mt-1 text-sm text-white">{row.upc || "-"}</div>
                  </div>

                  <div className="rounded-2xl bg-black/25 p-3">
                    <div className="text-xs uppercase text-white/30">Streams</div>
                    <div className="mt-1 text-sm text-white">{row.streams ?? "-"}</div>
                  </div>

                  <div className="rounded-2xl bg-black/25 p-3">
                    <div className="text-xs uppercase text-white/30">Revenue</div>
                    <div className="mt-1 text-sm font-black text-pink-300">
                      {row.currency} {row.revenue.toLocaleString()}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-black/25 p-3">
                    <div className="text-xs uppercase text-white/30">Period</div>
                    <div className="mt-1 text-sm text-white">{row.period || row.report.period || "-"}</div>
                  </div>
                </div>
              </div>

              <form action={assignSplitToRow} className="rounded-2xl border border-pink-400/10 bg-black/25 p-4">
                <input type="hidden" name="rowId" value={row.id} />

                <label className="text-xs font-bold uppercase text-white/35">
                  Assign Revenue Split
                </label>

                <select name="splitId" className="mt-3" required defaultValue="">
                  <option value="">Choose split</option>
                  {splits.map((split) => (
                    <option key={split.id} value={split.id}>
                      {split.title} · {split.artist.name} · {split.artistPercent}/{split.companyPercent}
                    </option>
                  ))}
                </select>

                <button className="mt-4 w-full bg-pink-500 px-4 py-3 text-sm font-black uppercase text-white hover:bg-pink-400">
                  Calculate & Match
                </button>
              </form>
            </div>
          </div>
        ))}

        {rows.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 p-10 text-center text-white/35">
            No unmatched rows. Luna matched all imported revenue data.
          </div>
        )}
      </div>
    </AppShell>
  );
}
