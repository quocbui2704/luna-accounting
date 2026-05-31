import AppShell from "../components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { createRevenueSplit, deleteRevenueSplit } from "./actions";

type ArtistOption = {
  id: string;
  name: string;
};

type CatalogOption = {
  id: string;
  title: string;
  artistName: string | null;
  artist: { name: string } | null;
};

type SplitItem = {
  id: string;
  title: string;
  artistPercent: number;
  companyPercent: number;
  status: string;
  artist: { name: string };
  catalogAsset: {
    title: string;
    isrc: string | null;
    upc: string | null;
  } | null;
};

export default async function SplitsPage() {
  const session = await requireWorkspace();
  const orgWhere = session.isPlatformAdmin ? {} : { organizationId: session.organizationId };

  const [artists, catalogAssets, splits] = await Promise.all([
    prisma.artist.findMany({ where: orgWhere, orderBy: { name: "asc" } }),
    prisma.catalogAsset.findMany({
      where: orgWhere,
      orderBy: { title: "asc" },
      include: { artist: true },
    }),
    prisma.revenueSplit.findMany({
      where: orgWhere,
      orderBy: { createdAt: "desc" },
      include: { artist: true, catalogAsset: true },
    }),
  ]);

  const typedArtists = artists as ArtistOption[];
  const typedCatalogAssets = catalogAssets as CatalogOption[];
  const typedSplits = splits as SplitItem[];

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Royalty Engine
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Revenue Splits
        </h1>

        <p className="mt-3 max-w-2xl text-white/45">
          Create royalty split rules between artists, partners and Soul Music Group / Orbital Music Group.
        </p>
      </div>

      <form
        action={createRevenueSplit}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-6"
      >
        <select name="catalogAssetId" defaultValue="">
          <option value="">Catalog Asset</option>
          {typedCatalogAssets.map((asset) => (
            <option key={asset.id} value={asset.id}>
              {asset.title} · {asset.artist?.name || asset.artistName || "Unknown artist"}
            </option>
          ))}
        </select>

        <input name="title" placeholder="Track / Catalog / Contract title" required />

        <select name="artistId" defaultValue="" required>
          <option value="">Artist / Partner</option>
          {typedArtists.map((artist) => (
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

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {typedSplits.map((split) => (
          <div
            key={split.id}
            className="rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 shadow-[0_0_35px_rgba(236,72,153,.06)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-white">
                  {split.catalogAsset?.title || split.title}
                </h2>

                <p className="mt-1 text-sm text-white/45">{split.artist.name}</p>

                {split.catalogAsset && (
                  <p className="mt-1 text-xs text-white/30">
                    ISRC: {split.catalogAsset.isrc || "-"} · UPC: {split.catalogAsset.upc || "-"}
                  </p>
                )}
              </div>

              <span className="rounded-full bg-pink-500/10 px-3 py-1 text-xs font-black text-pink-200">
                {split.status}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-pink-400/10 bg-black/25 p-4">
                <div className="text-xs uppercase text-white/30">Artist</div>
                <div className="mt-2 text-3xl font-black text-pink-300">
                  {split.artistPercent}%
                </div>
              </div>

              <div className="rounded-2xl border border-pink-400/10 bg-black/25 p-4">
                <div className="text-xs uppercase text-white/30">Company</div>
                <div className="mt-2 text-3xl font-black text-white">
                  {split.companyPercent}%
                </div>
              </div>
            </div>

            <form
              action={async () => {
                "use server";
                await deleteRevenueSplit(split.id);
              }}
            >
              <button className="mt-5 w-full bg-red-500/10 px-4 py-3 text-xs font-black uppercase text-red-300 hover:bg-red-500/20">
                Delete
              </button>
            </form>
          </div>
        ))}

        {typedSplits.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-white/35 md:col-span-3">
            No revenue splits yet. Add an artist first, then create a split.
          </div>
        )}
      </div>
    </AppShell>
  );
}
