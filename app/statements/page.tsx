import AppShell from "../components/AppShell";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { generateStatement } from "./actions";

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function StatementsPage() {
  const [artists, statements] = await Promise.all([
    prisma.artist.findMany({ orderBy: { name: "asc" } }),
    prisma.royaltyStatement.findMany({
      orderBy: { createdAt: "desc" },
      include: { artist: true },
    }),
  ]);

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Statements
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Royalty Statements
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          Generate artist royalty statements from matched revenue and payout data.
        </p>
      </div>

      <form
        action={generateStatement}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-3"
      >
        <select name="artistId" defaultValue="" required>
          <option value="">Artist / Partner</option>
          {artists.map((artist) => (
            <option key={artist.id} value={artist.id}>
              {artist.name}
            </option>
          ))}
        </select>

        <input name="period" placeholder="Period: 2026-05" required />

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          Generate Statement
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {statements.map((statement) => (
          <Link
            key={statement.id}
            href={`/statements/${statement.id}`}
            className="grid gap-4 rounded-3xl border border-pink-400/10 bg-white/[0.04] p-5 transition hover:bg-pink-500/10 md:grid-cols-[1fr_130px_130px_130px]"
          >
            <div>
              <div className="text-xl font-black text-white">{statement.artist.name}</div>
              <p className="mt-1 text-sm text-white/45">Period {statement.period} · {statement.status}</p>
            </div>

            <div>
              <div className="text-xs uppercase text-white/30">Gross</div>
              <div className="mt-1 font-black">{money(statement.grossRevenue, statement.currency)}</div>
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
          <div className="rounded-3xl border border-dashed border-white/10 p-10 text-center text-white/35">
            No royalty statements yet.
          </div>
        )}
      </div>
    </AppShell>
  );
}
