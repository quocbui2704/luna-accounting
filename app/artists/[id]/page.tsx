import AppShell from "@/app/components/AppShell";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

type PageProps = {
  params: Promise<{ id: string }>;
};

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function ArtistDetailPage({ params }: PageProps) {
  const { id } = await params;

  const artist = await prisma.artist.findUnique({
    where: { id },
    include: {
      splits: {
        include: {
          calculations: {
            include: {
              reportRow: true,
            },
          },
        },
      },
      payouts: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!artist) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-red-400/20 bg-red-500/10 p-8 text-red-200">
          Artist not found.
        </div>
      </AppShell>
    );
  }

  const calculations = artist.splits.flatMap((split) =>
    split.calculations.map((calculation) => ({
      ...calculation,
      splitTitle: split.title,
    }))
  );

  const grossRevenue = calculations.reduce((sum, item) => sum + item.grossRevenue, 0);
  const artistOwed = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const companyShare = calculations.reduce((sum, item) => sum + item.companyAmount, 0);
  const paid = artist.payouts.filter((item) => item.status === "Paid").reduce((sum, item) => sum + item.amount, 0);
  const pendingPayouts = artist.payouts.filter((item) => item.status !== "Paid" && item.status !== "Cancelled").reduce((sum, item) => sum + item.amount, 0);
  const outstanding = artistOwed - paid;

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <Link href="/artists" className="text-sm font-bold text-pink-300 hover:underline">
            ← Back to Artists
          </Link>

          <div className="mt-5 text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Artist 360
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            {artist.name}
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">
            {artist.email || "No email"} · {artist.country || "No country"} · {artist.status}
          </p>
        </div>

        <div className="rounded-2xl border border-pink-400/15 bg-white/[0.035] px-5 py-4">
          <div className="text-xs font-bold uppercase text-white/35">Outstanding</div>
          <div className="mt-1 text-2xl font-black text-pink-300">{money(outstanding)}</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Gross Revenue</div>
          <div className="mt-3 text-3xl font-black">{money(grossRevenue)}</div>
        </div>
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Artist Owed</div>
          <div className="mt-3 text-3xl font-black text-pink-300">{money(artistOwed)}</div>
        </div>
        <div className="rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Paid</div>
          <div className="mt-3 text-3xl font-black">{money(paid)}</div>
        </div>
        <div className="rounded-2xl border border-yellow-400/10 bg-yellow-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Pending Payouts</div>
          <div className="mt-3 text-3xl font-black">{money(pendingPayouts)}</div>
        </div>
        <div className="rounded-2xl border border-violet-400/10 bg-violet-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Company Share</div>
          <div className="mt-3 text-3xl font-black">{money(companyShare)}</div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-5">
          <h2 className="mb-4 text-xl font-black">Revenue Splits</h2>
          <div className="space-y-3">
            {artist.splits.map((split) => (
              <div key={split.id} className="rounded-2xl border border-pink-400/10 bg-black/25 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-black">{split.title}</h3>
                    <p className="mt-1 text-sm text-white/40">{split.isrc || "No ISRC"} · {split.upc || "No UPC"}</p>
                  </div>
                  <span className="rounded-full bg-pink-500/10 px-3 py-1 text-xs font-black text-pink-200">{split.status}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/[0.04] p-3">
                    <div className="text-xs uppercase text-white/30">Artist</div>
                    <div className="mt-1 text-2xl font-black text-pink-300">{split.artistPercent}%</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] p-3">
                    <div className="text-xs uppercase text-white/30">Company</div>
                    <div className="mt-1 text-2xl font-black">{split.companyPercent}%</div>
                  </div>
                </div>
              </div>
            ))}
            {artist.splits.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-white/35">No revenue splits yet.</div>}
          </div>
        </section>

        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-5">
          <h2 className="mb-4 text-xl font-black">Payout History</h2>
          <div className="space-y-3">
            {artist.payouts.map((payout) => (
              <div key={payout.id} className="rounded-2xl border border-pink-400/10 bg-black/25 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-black">{money(payout.amount, payout.currency)}</h3>
                    <p className="mt-1 text-sm text-white/40">{payout.period || "No period"} · {payout.method || "No method"}</p>
                  </div>
                  <span className="rounded-full bg-pink-500/10 px-3 py-1 text-xs font-black text-pink-200">{payout.status}</span>
                </div>
              </div>
            ))}
            {artist.payouts.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-white/35">No payouts yet.</div>}
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-5">
        <h2 className="mb-4 text-xl font-black">Matched Revenue Rows</h2>
        <div className="space-y-3">
          {calculations.map((calculation) => (
            <div key={calculation.id} className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/25 p-4 md:grid-cols-[1fr_130px_130px_130px]">
              <div>
                <h3 className="font-black">{calculation.reportRow.title || calculation.splitTitle}</h3>
                <p className="mt-1 text-sm text-white/40">
                  {calculation.reportRow.platform || "Unknown platform"} · {calculation.reportRow.period || "No period"} · {calculation.reportRow.country || "-"}
                </p>
              </div>
              <div>
                <div className="text-xs uppercase text-white/30">Gross</div>
                <div className="mt-1 font-black">{money(calculation.grossRevenue, calculation.currency)}</div>
              </div>
              <div>
                <div className="text-xs uppercase text-white/30">Artist</div>
                <div className="mt-1 font-black text-pink-300">{money(calculation.artistAmount, calculation.currency)}</div>
              </div>
              <div>
                <div className="text-xs uppercase text-white/30">Company</div>
                <div className="mt-1 font-black">{money(calculation.companyAmount, calculation.currency)}</div>
              </div>
            </div>
          ))}
          {calculations.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">No matched revenue rows yet.</div>}
        </div>
      </section>
    </AppShell>
  );
}
