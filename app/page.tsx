import Link from "next/link";
import AppShell from "./components/AppShell";
import { prisma } from "@/lib/prisma";
import {
  ArrowDownLeft,
  CreditCard,
  FileText,
  BarChart3,
  ReceiptText,
  Users,
  Split,
} from "lucide-react";

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function Home() {
  const [transactions, calculations, payouts, artists, reports] = await Promise.all([
    prisma.transaction.findMany(),
    prisma.royaltyCalculation.findMany({
      include: {
        split: {
          include: { artist: true },
        },
        reportRow: true,
      },
    }),
    prisma.payout.findMany(),
    prisma.artist.findMany(),
    prisma.reportImport.findMany(),
  ]);

  const grossRevenue = calculations.reduce((sum, item) => sum + item.grossRevenue, 0);
  const artistOwed = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const companyShare = calculations.reduce((sum, item) => sum + item.companyAmount, 0);
  const expenses = transactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const paid = payouts
    .filter((item) => item.status === "Paid")
    .reduce((sum, item) => sum + item.amount, 0);
  const pendingPayouts = payouts
    .filter((item) => item.status !== "Paid" && item.status !== "Cancelled")
    .reduce((sum, item) => sum + item.amount, 0);

  const outstanding = artistOwed - paid;
  const netProfit = companyShare - expenses;

  const artistRanking = artists
    .map((artist) => {
      const artistCalculations = calculations.filter(
        (item) => item.split.artistId === artist.id
      );

      const revenue = artistCalculations.reduce(
        (sum, item) => sum + item.grossRevenue,
        0
      );

      const royalties = artistCalculations.reduce(
        (sum, item) => sum + item.artistAmount,
        0
      );

      return {
        id: artist.id,
        name: artist.name,
        revenue,
        royalties,
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const platformMap = new Map<string, number>();

  for (const item of calculations) {
    const platform = item.reportRow.platform || "Unknown";
    platformMap.set(platform, (platformMap.get(platform) || 0) + item.grossRevenue);
  }

  const platformRanking = [...platformMap.entries()]
    .map(([platform, revenue]) => ({ platform, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const stats = [
    {
      title: "Gross Revenue",
      value: money(grossRevenue),
      label: "Imported report revenue",
      icon: ArrowDownLeft,
    },
    {
      title: "Artist Royalties Owed",
      value: money(outstanding),
      label: `${money(paid)} paid`,
      icon: CreditCard,
    },
    {
      title: "Pending Payouts",
      value: money(pendingPayouts),
      label: "Waiting approval / payment",
      icon: FileText,
    },
    {
      title: "Net Profit",
      value: money(netProfit),
      label: "Company share minus expenses",
      icon: BarChart3,
    },
  ];

  const modules = [
    { name: "Transactions", href: "/transactions", desc: "Income, expenses and accounting records.", icon: ReceiptText },
    { name: "Artists", href: "/artists", desc: "Artist roster and royalty recipients.", icon: Users },
    { name: "Revenue Splits", href: "/splits", desc: "Track-level split rules and ownership.", icon: Split },
    { name: "Reports", href: "/reports", desc: "CSV imports, matching and royalty calculations.", icon: BarChart3 },
  ];

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Luna Accounting
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            Manage Revenue, Royalties & Payouts in One Place
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">
            Track income, approve payouts, manage contracts and automate royalty operations for labels, distributors and creators.
          </p>
        </div>

        <div className="rounded-2xl border border-pink-400/15 bg-white/[0.035] px-5 py-4 shadow-[0_0_40px_rgba(236,72,153,.08)]">
          <div className="text-xs font-bold uppercase text-white/35">Reports Imported</div>
          <div className="mt-1 text-2xl font-black text-pink-300">{reports.length}</div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.title} className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5 shadow-[0_0_35px_rgba(236,72,153,.06)]">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500/10 text-pink-300">
                <Icon className="h-5 w-5" />
              </div>

              <div className="text-xs font-bold uppercase tracking-wider text-white/35">
                {item.title}
              </div>

              <div className="mt-3 text-3xl font-black tracking-tight text-white">
                {item.value}
              </div>

              <div className="mt-2 text-sm text-pink-200/55">
                {item.label}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-black">Top Artists by Revenue</h2>
            <span className="text-sm text-white/35">{artists.length} artists</span>
          </div>

          <div className="space-y-3">
            {artistRanking.map((artist, index) => (
              <Link
                key={artist.id}
                href={`/artists/${artist.id}`}
                className="grid grid-cols-[40px_1fr_140px] items-center gap-3 rounded-2xl border border-pink-400/10 bg-black/25 p-4 transition hover:bg-pink-500/10"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500/10 text-sm font-black text-pink-300">
                  {index + 1}
                </div>

                <div>
                  <div className="font-black text-white">{artist.name}</div>
                  <div className="mt-1 text-xs text-white/35">
                    Royalties: {money(artist.royalties)}
                  </div>
                </div>

                <div className="text-right font-black text-pink-300">
                  {money(artist.revenue)}
                </div>
              </Link>
            ))}

            {artistRanking.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
                No artist revenue yet.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-black">Platform Revenue</h2>
            <span className="text-sm text-white/35">Imported reports</span>
          </div>

          <div className="space-y-3">
            {platformRanking.map((item, index) => (
              <div
                key={item.platform}
                className="grid grid-cols-[40px_1fr_140px] items-center gap-3 rounded-2xl border border-pink-400/10 bg-black/25 p-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-black text-violet-300">
                  {index + 1}
                </div>

                <div>
                  <div className="font-black text-white">{item.platform}</div>
                  <div className="mt-1 text-xs text-white/35">Gross revenue</div>
                </div>

                <div className="text-right font-black text-pink-300">
                  {money(item.revenue)}
                </div>
              </div>
            ))}

            {platformRanking.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
                No platform data yet.
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        {modules.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border border-pink-400/10 bg-white/[0.045] p-6 shadow-[0_0_35px_rgba(236,72,153,.06)] transition hover:-translate-y-0.5 hover:border-pink-400/35 hover:bg-pink-500/10"
            >
              <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500/10 text-pink-300 group-hover:bg-pink-500 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>

              <div className="text-lg font-black text-white">
                {item.name}
              </div>

              <div className="mt-1 text-sm text-white/40">
                {item.desc}
              </div>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
