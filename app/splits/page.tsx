import AppShell from "../components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { createRevenueSplit, deleteRevenueSplit, updateRevenueSplitPercent } from "./actions";

type SplitRow = {
  id: string;
  title: string;
  trackTitle: string | null;
  artistName: string | null;
  isrc: string | null;
  upc: string | null;
  artistPercent: number;
  companyPercent: number;
  status: string;
  artist: { name: string };
};

export default async function SplitsPage() {
  const session = await requireWorkspace();
  const orgWhere = session.isPlatformAdmin ? {} : { organizationId: session.organizationId };

  const [artists, catalogAssets, splits, calculations] = await Promise.all([
    prisma.artist.findMany({ where: orgWhere, orderBy: { name: "asc" } }),
    prisma.catalogAsset.findMany({
      where: orgWhere,
      orderBy: { title: "asc" },
      include: { artist: true },
    }),
    prisma.revenueSplit.findMany({
      where: orgWhere,
      orderBy: { createdAt: "desc" },
      include: { artist: true },
    }),
    prisma.royaltyCalculation.findMany({
      where: orgWhere,
      include: { split: true },
    }),
  ]);

  const typedSplits = splits as SplitRow[];

  const revenueBySplit = new Map<string, number>();

  for (const calc of calculations) {
    revenueBySplit.set(
      calc.splitId,
      (revenueBySplit.get(calc.splitId) || 0) + calc.grossRevenue
    );
  }

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Royalty Engine
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Revenue Splits
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          Review auto-created splits, track-level revenue, ISRC / UPC and adjust royalty percentages per track or artist.
        </p>
      </div>

      <form
        action={createRevenueSplit}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-6"
      >
        <select name="catalogAssetId" defaultValue="">
          <option value="">Catalog Asset</option>
          {catalogAssets.map((asset) => (
            <option key={asset.id} value={asset.id}>
              {asset.title} · {asset.artist?.name || asset.artistName || "Unknown artist"}
            </option>
          ))}
        </select>

        <input name="title" placeholder="Track / Catalog / Contract title" required />

        <select name="artistId" defaultValue="" required>
          <option value="">Artist / Partner</option>
          {artists.map((artist) => (
            <option key={artist.id} value={artist.id}>
              {artist.name}
            </option>
          ))}
        </select>

        <input name="artistPercent" type="number" placeholder="Artist %" required />
        <input name="companyPercent" type="number" placeholder="Company %" required />

        <select name="status" defaultValue="Active">
          <option>Active</option>
          <option>Draft</option>
          <option>Paused</option>
          <option>Archived</option>
        </select>

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400 md:col-span-6">
          Create Split
        </button>
      </form>

      <div className="mt-8 overflow-hidden rounded-3xl border border-pink-400/10 bg-white/[0.035]">
        <div className="grid grid-cols-[1.7fr_1.1fr_1fr_1fr_110px_90px_90px_130px] gap-3 border-b border-pink-400/10 bg-black/25 px-5 py-4 text-xs font-black uppercase tracking-wider text-white/35">
          <div>Track</div>
          <div>Artist</div>
          <div>ISRC</div>
          <div>UPC</div>
          <div>Revenue</div>
          <div>Artist %</div>
          <div>Company %</div>
          <div>Action</div>
        </div>

        <div className="divide-y divide-pink-400/10">
          {typedSplits.map((split) => {
            const revenue = revenueBySplit.get(split.id) || 0;
            const trackTitle = split.trackTitle || split.title || "Untitled";
            const artistName = split.artistName || split.artist?.name || "Unknown Artist";

            return (
              <form
                key={split.id}
                action={async (formData) => {
                  "use server";
                  await updateRevenueSplitPercent(split.id, formData);
                }}
                className="grid grid-cols-[1.7fr_1.1fr_1fr_1fr_110px_90px_90px_130px] items-center gap-3 px-5 py-4 text-sm hover:bg-pink-500/[0.035]"
              >
                <div>
                  <div className="font-black text-white">{trackTitle}</div>
                  <div className="mt-1 text-xs text-white/30">{split.status}</div>
                </div>

                <div className="truncate text-white/70">{artistName}</div>

                <div className="truncate font-mono text-xs text-white/45">
                  {split.isrc || "-"}
                </div>

                <div className="truncate font-mono text-xs text-white/45">
                  {split.upc || "-"}
                </div>

                <div className="font-black text-pink-300">
                  ${revenue.toFixed(4)}
                </div>

                <input
                  name="artistPercent"
                  type="number"
                  step="0.01"
                  defaultValue={split.artistPercent}
                  className="rounded-xl bg-black/40 px-3 py-2 font-black text-pink-300 outline-none"
                />

                <input
                  name="companyPercent"
                  type="number"
                  step="0.01"
                  defaultValue={split.companyPercent}
                  className="rounded-xl bg-black/40 px-3 py-2 font-black text-white outline-none"
                />

                <button className="rounded-xl bg-pink-500 px-3 py-2 text-xs font-black uppercase text-white hover:bg-pink-400">
                  Save
                </button>
              </form>
            );
          })}

          {typedSplits.length === 0 && (
            <div className="p-10 text-center text-white/35">
              No revenue splits yet. Upload a report to auto-create splits.
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 text-sm text-white/35">
        Tip: auto-created splits default to 80/20. Edit any row and click Save to recalculate related royalty calculations and statements.
      </div>
    </AppShell>
  );
}
