import AppShell from "../components/AppShell";
import { prisma } from "@/lib/prisma";
import { createPayout, deletePayout, updatePayoutStatus } from "./actions";

const statuses = ["Pending", "Approved", "Paid", "Cancelled"];

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function PayoutsPage() {
  const [artists, payouts, calculations] = await Promise.all([
    prisma.artist.findMany({ orderBy: { name: "asc" } }),
    prisma.payout.findMany({
      orderBy: { createdAt: "desc" },
      include: { artist: true },
    }),
    prisma.royaltyCalculation.findMany({
      include: {
        split: {
          include: { artist: true },
        },
      },
    }),
  ]);

  const totalOwed = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const totalPaid = payouts
    .filter((item) => item.status === "Paid")
    .reduce((sum, item) => sum + item.amount, 0);
  const pending = payouts
    .filter((item) => item.status !== "Paid" && item.status !== "Cancelled")
    .reduce((sum, item) => sum + item.amount, 0);
  const outstanding = totalOwed - totalPaid;

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Luna Payout Engine
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            Payouts
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">
            Track artist royalty obligations, approvals and payment status.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Artist Owed</div>
          <div className="mt-3 text-3xl font-black text-pink-300">{money(totalOwed)}</div>
        </div>

        <div className="rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Paid</div>
          <div className="mt-3 text-3xl font-black text-white">{money(totalPaid)}</div>
        </div>

        <div className="rounded-2xl border border-yellow-400/10 bg-yellow-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Pending</div>
          <div className="mt-3 text-3xl font-black text-white">{money(pending)}</div>
        </div>

        <div className="rounded-2xl border border-red-400/10 bg-red-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Outstanding</div>
          <div className="mt-3 text-3xl font-black text-white">{money(outstanding)}</div>
        </div>
      </div>

      <form
        action={createPayout}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-6"
      >
        <select name="artistId" defaultValue="" required>
          <option value="">Artist / Partner</option>
          {artists.map((artist) => (
            <option key={artist.id} value={artist.id}>
              {artist.name}
            </option>
          ))}
        </select>

        <input name="amount" type="number" step="0.01" placeholder="Amount" required />
        <input name="currency" defaultValue="USD" placeholder="Currency" />
        <input name="period" placeholder="Period: 2026-05" />
        <input name="method" placeholder="Bank / Wise / PayPal" />

        <select name="status" defaultValue="Pending">
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>

        <input name="note" placeholder="Note" className="md:col-span-5" />

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          Add Payout
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {payouts.map((payout) => (
          <div
            key={payout.id}
            className="grid gap-4 rounded-3xl border border-pink-400/10 bg-white/[0.04] p-5 md:grid-cols-[1fr_160px_150px_220px]"
          >
            <div>
              <h2 className="text-xl font-black">{payout.artist.name}</h2>
              <p className="mt-1 text-sm text-white/45">
                {payout.period || "No period"} · {payout.method || "No method"}
              </p>
              {payout.note && <p className="mt-2 text-sm text-white/35">{payout.note}</p>}
            </div>

            <div>
              <div className="text-xs uppercase text-white/30">Amount</div>
              <div className="mt-1 font-black text-pink-300">
                {money(payout.amount, payout.currency)}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase text-white/30">Status</div>
              <div className="mt-1 font-black text-white">{payout.status}</div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {statuses.filter((s) => s !== payout.status).slice(0, 3).map((status) => (
                <form
                  key={status}
                  action={async () => {
                    "use server";
                    await updatePayoutStatus(payout.id, status);
                  }}
                >
                  <button className="w-full bg-white/[0.06] px-3 py-2 text-[10px] font-black uppercase text-white/70 hover:bg-pink-500/20">
                    {status}
                  </button>
                </form>
              ))}

              <form
                action={async () => {
                  "use server";
                  await deletePayout(payout.id);
                }}
              >
                <button className="w-full bg-red-500/10 px-3 py-2 text-[10px] font-black uppercase text-red-300 hover:bg-red-500/20">
                  Delete
                </button>
              </form>
            </div>
          </div>
        ))}

        {payouts.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 p-10 text-center text-white/35">
            No payouts yet.
          </div>
        )}
      </div>
    </AppShell>
  );
}
