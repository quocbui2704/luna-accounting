import { useT } from "@/lib/use-t";
import AppShell from "../components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { createCatalogAsset, deleteCatalogAsset } from "./actions";

export default async function CatalogPage() {
  const t = await useT();
  const session = await requireWorkspace();
  const orgWhere = session.isPlatformAdmin ? {} : { organizationId: session.organizationId };

  const [assets, artists, calculations] = await Promise.all([
    prisma.catalogAsset.findMany({
      where: orgWhere,
      orderBy: { createdAt: "desc" },
      include: { artist: true },
    }),
    prisma.artist.findMany({ where: orgWhere, orderBy: { name: "asc" } }),
    prisma.royaltyCalculation.findMany({
      include: { reportRow: true },
    }),
  ]);

  function assetRevenue(title: string, isrc?: string | null, upc?: string | null) {
    return calculations
      .filter((item) => {
        const row = item.reportRow;
        if (isrc && row.isrc && row.isrc.toLowerCase() === isrc.toLowerCase()) return true;
        if (upc && row.upc && row.upc.toLowerCase() === upc.toLowerCase()) return true;
        return row.title?.toLowerCase() === title.toLowerCase();
      })
      .reduce((sum, item) => sum + item.grossRevenue, 0);
  }

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Catalog
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          {t.catalog}
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          {t.catalogDesc}
        </p>
      </div>

      <form
        action={createCatalogAsset}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-6"
      >
        <input name="title" placeholder={t.trackTitle} required />

        <select name="artistId" defaultValue="">
          <option value="">{t.linkedArtist}</option>
          {artists.map((artist) => (
            <option key={artist.id} value={artist.id}>
              {artist.name}
            </option>
          ))}
        </select>

        <input name="artistName" placeholder={t.artistNameFallback} />
        <input name="isrc" placeholder="ISRC" />
        <input name="upc" placeholder="UPC" />

        <select name="status" defaultValue="Active">
          <option>Active</option>
          <option>Draft</option>
          <option>Archived</option>
          <option>Disputed</option>
        </select>

        <input
          name="ownership"
          placeholder={t.ownershipPlaceholder}
          className="md:col-span-3"
        />
        <input name="notes" placeholder={t.notes} className="md:col-span-2" />

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          {t.addAsset}
        </button>
      </form>

      <div className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">{t.catalogAssets}</h2>
          <span className="text-sm text-white/35">
            {assets.length} {t.assets}
          </span>
        </div>

        <div className="space-y-3">
          {assets.map((asset) => {
            const revenue = assetRevenue(asset.title, asset.isrc, asset.upc);

            return (
              <div
                key={asset.id}
                className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/25 p-4 md:grid-cols-[1fr_150px_150px_120px]"
              >
                <div>
                  <h3 className="font-black text-white">{asset.title}</h3>
                  <p className="mt-1 text-sm text-white/45">
                    {asset.artist?.name || asset.artistName || ("unknownArtist" in t ? t.unknownArtist : "Unknown artist")}
                  </p>
                  <p className="mt-1 text-xs text-white/30">
                    ISRC: {asset.isrc || "-"} · UPC: {asset.upc || "-"}
                  </p>
                </div>

                <div>
                  <div className="text-xs uppercase text-white/30">{t.revenue}</div>
                  <div className="mt-1 font-black text-pink-300">${revenue.toLocaleString()}</div>
                </div>

                <div>
                  <div className="text-xs uppercase text-white/30">{t.ownership}</div>
                  <div className="mt-1 text-sm font-bold text-white">{asset.ownership || "-"}</div>
                </div>

                <form
                  action={async () => {
                    "use server";
                    await deleteCatalogAsset(asset.id);
                  }}
                >
                  <button className="rounded-xl bg-red-500/10 px-4 py-2 text-xs font-black uppercase text-red-300 hover:bg-red-500/20">
                    {t.delete}
                  </button>
                </form>
              </div>
            );
          })}

          {assets.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
              {t.noCatalogAssets}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
