import { useT } from "@/lib/use-t";
import AppShell from "../components/AppShell";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { createArtist, deleteArtist } from "./actions";

type ArtistItem = {
  id: string;
  name: string;
  email: string | null;
  country: string | null;
  status: string;
  notes: string | null;
  splits: { id: string }[];
};

export default async function ArtistsPage() {
  const t = await useT();
  const session = await requireWorkspace();

  const artists = (await prisma.artist.findMany({
    where: session.isPlatformAdmin ? {} : { organizationId: session.organizationId },
    orderBy: { createdAt: "desc" },
    include: { splits: true },
  })) as ArtistItem[];

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Roster
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          {t.artists}
        </h1>

        <p className="mt-3 max-w-2xl text-white/45">
          {t.artistManagementDesc}
        </p>
      </div>

      <form
        action={createArtist}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-5"
      >
        <input name="name" placeholder={t.artistName} required />
        <input name="email" placeholder="Email" />
        <input name="country" placeholder={t.country} />

        <select name="status" defaultValue="Active">
          <option>Active</option>
          <option>Pending</option>
          <option>Paused</option>
          <option>Archived</option>
        </select>

        <input name="notes" placeholder={t.notes} />

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400 md:col-span-5">
          {t.addArtist}
        </button>
      </form>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {artists.map((artist) => (
          <div
            key={artist.id}
            className="rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 shadow-[0_0_35px_rgba(236,72,153,.06)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <Link href={`/artists/${artist.id}`} className="text-xl font-black text-white hover:text-pink-300">
                  {artist.name}
                </Link>
                <p className="mt-1 text-sm text-white/45">
                  {artist.email || ("noEmail" in t ? t.noEmail : "No email")}
                </p>
              </div>

              <span className="rounded-full bg-pink-500/10 px-3 py-1 text-xs font-black text-pink-200">
                {artist.status}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-black/25 p-3">
                <div className="text-xs uppercase text-white/30">{t.country}</div>
                <div className="mt-1 font-bold text-white">{artist.country || "-"}</div>
              </div>

              <div className="rounded-2xl bg-black/25 p-3">
                <div className="text-xs uppercase text-white/30">Splits</div>
                <div className="mt-1 font-bold text-pink-300">{artist.splits.length}</div>
              </div>
            </div>

            {artist.notes && <p className="mt-4 text-sm text-white/45">{artist.notes}</p>}

            <form
              action={async () => {
                "use server";
                await deleteArtist(artist.id);
              }}
            >
              <button className="mt-5 w-full bg-red-500/10 px-4 py-3 text-xs font-black uppercase text-red-300 hover:bg-red-500/20">
                {t.delete}
              </button>
            </form>
          </div>
        ))}

        {artists.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-white/35 md:col-span-3">
            {t.noArtists}
          </div>
        )}
      </div>
    </AppShell>
  );
}
