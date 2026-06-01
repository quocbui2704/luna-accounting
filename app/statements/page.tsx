import { useT } from "@/lib/use-t";
import AppShell from "../components/AppShell";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { generateStatement, deleteStatement } from "./actions";

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function StatementsPage() {
  const t = await useT();

  const [artists, reportPeriods, statements] = await Promise.all([
    prisma.artist.findMany({ orderBy: { name: "asc" } }),
    prisma.reportRow.findMany({
      where: { period: { not: "" } },
      orderBy: { createdAt: "desc" },
      distinct: ["period"],
      select: { period: true },
    }),
    prisma.royaltyStatement.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        artist: {
          include: {
            splits: {
              include: {
                calculations: {
                  include: { reportRow: true },
                },
              },
            },
          },
        },
      },
    }),
  ]);

  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Statements
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          {t.statements}
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          {t.statementsDesc}
        </p>
      </div>

      <form
        action={generateStatement}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-3"
      >
        <select name="artistId" defaultValue="" required>
          <option value="">{t.artistPartner}</option>
          {artists.map((artist) => (
            <option key={artist.id} value={artist.id}>
              {artist.name}
            </option>
          ))}
        </select>

        <select name="period" defaultValue="" required>
          <option value="">{t.selectReportPeriod}</option>
          {Array.from(
            new Set(
              reportPeriods
                .map((report) => report.period)
                .filter((period): period is string => Boolean(period))
            )
          ).map((period) => (
            <option key={period} value={period}>
              {period}
            </option>
          ))}
        </select>

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          {t.generateStatement}
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {statements.map((statement) => {
          const gross = statement.artist.splits
            .flatMap((split) => split.calculations)
            .filter((calc) => calc.reportRow.period === statement.period)
            .reduce((sum, calc) => sum + calc.grossRevenue, 0);

          const artistAmount = statement.artist.splits
            .flatMap((split) => split.calculations)
            .filter((calc) => calc.reportRow.period === statement.period)
            .reduce((sum, calc) => sum + calc.artistAmount, 0);

          const outstanding = artistAmount - statement.paidAmount;

          return (
            <div
              key={statement.id}
              className="grid gap-4 rounded-3xl border border-pink-400/10 bg-white/[0.04] p-5 transition hover:bg-pink-500/10 md:grid-cols-[1fr_130px_130px_130px]"
            >
              <div>
                <Link href={`/statements/${statement.id}`} className="text-xl font-black text-white hover:text-pink-300">
                  {statement.artist.name}
                </Link>
                <p className="mt-1 text-sm text-white/45">
                  {t.period} {statement.period} · {statement.status}
                </p>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">{t.gross}</div>
                <div className="mt-1 font-black">{money(gross, statement.currency)}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">{t.artist}</div>
                <div className="mt-1 font-black text-pink-300">{money(artistAmount, statement.currency)}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">{t.outstanding}</div>
                <div className="mt-1 font-black">{money(outstanding, statement.currency)}</div>
              </div>

              <form
                action={async () => {
                  "use server";
                  await deleteStatement(statement.id);
                }}
                className="md:col-span-4"
              >
                <button className="rounded-xl bg-red-500/10 px-4 py-2 text-xs font-black uppercase text-red-300 hover:bg-red-500/20">
                  {t.delete}
                </button>
              </form>
            </div>
          );
        })}

        {statements.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-white/35">
            {t.noStatements}
          </div>
        )}
      </div>
    </AppShell>
  );
}
