import AppShell from "@/app/components/AppShell";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PdfButton from "./pdf-button";

type PageProps = {
  params: Promise<{ id: string }>;
};

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function StatementDetailPage({ params }: PageProps) {
  const { id } = await params;

  const statement = await prisma.royaltyStatement.findUnique({
    where: { id },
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
  });

  if (!statement) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-red-400/20 bg-red-500/10 p-8 text-red-200">
          Statement not found.
        </div>
      </AppShell>
    );
  }

  const allRows = statement.artist.splits.flatMap((split) =>
    split.calculations.map((calculation) => ({
      ...calculation,
      splitTitle: split.title,
    }))
  );

  const periodRows = allRows.filter(
    (calculation) => calculation.reportRow.period === statement.period
  );

  const rows = periodRows.length > 0 ? periodRows : allRows;

  return (
    <AppShell>
      <div data-statement-pdf className="rounded-[28px] bg-[#050008] p-2 text-white">
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <Link href="/statements" className="text-sm font-bold text-pink-300 hover:underline">
            ← Back to Statements
          </Link>

          <div className="mt-5 text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Royalty Statement
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            {statement.artist.name}
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">
            Period {statement.period} · {statement.status}
          </p>
        </div>

        <PdfButton
          artistName={statement.artist.name}
          period={statement.period}
          grossRevenue={rows.reduce((sum, item) => sum + item.grossRevenue, 0)}
          artistAmount={rows.reduce((sum, item) => sum + item.artistAmount, 0)}
          companyAmount={rows.reduce((sum, item) => sum + item.companyAmount, 0)}
          paidAmount={statement.paidAmount}
          outstanding={rows.reduce((sum, item) => sum + item.artistAmount, 0) - statement.paidAmount}
          currency={statement.currency}
          rows={rows.map((row) => ({
            title: row.reportRow.title || row.splitTitle,
            platform: row.reportRow.platform || "Unknown",
            country: row.reportRow.country || "-",
            gross: row.grossRevenue,
            artist: row.artistAmount,
            company: row.companyAmount,
          }))}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Gross Revenue</div>
          <div className="mt-3 text-3xl font-black">{money(rows.reduce((sum, item) => sum + item.grossRevenue, 0), statement.currency)}</div>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Artist Share</div>
          <div className="mt-3 text-3xl font-black text-pink-300">{money(rows.reduce((sum, item) => sum + item.artistAmount, 0), statement.currency)}</div>
        </div>

        <div className="rounded-2xl border border-violet-400/10 bg-violet-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Company Share</div>
          <div className="mt-3 text-3xl font-black">{money(rows.reduce((sum, item) => sum + item.companyAmount, 0), statement.currency)}</div>
        </div>

        <div className="rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Paid</div>
          <div className="mt-3 text-3xl font-black">{money(statement.paidAmount, statement.currency)}</div>
        </div>

        <div className="rounded-2xl border border-red-400/10 bg-red-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Outstanding</div>
          <div className="mt-3 text-3xl font-black">{money(rows.reduce((sum, item) => sum + item.artistAmount, 0) - statement.paidAmount, statement.currency)}</div>
        </div>
      </div>

      <section className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
        <h2 className="text-xl font-black">Revenue Lines</h2>

        <div className="mt-5 space-y-3">
          {rows.map((row) => (
            <div
              key={row.id}
              className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/25 p-4 md:grid-cols-[1fr_130px_130px_130px]"
            >
              <div>
                <div className="font-black">{row.reportRow.title || row.splitTitle}</div>
                <div className="mt-1 text-sm text-white/40">
                  {row.reportRow.platform || "Unknown"} · {row.reportRow.country || "-"}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Gross</div>
                <div className="mt-1 font-black">{money(row.grossRevenue, row.currency)}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Artist</div>
                <div className="mt-1 font-black text-pink-300">{money(row.artistAmount, row.currency)}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Company</div>
                <div className="mt-1 font-black">{money(row.companyAmount, row.currency)}</div>
              </div>
            </div>
          ))}

          {rows.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
              No revenue lines for this statement period.
            </div>
          )}
        </div>
      </section>
      </div>
    </AppShell>
  );
}
