import { cookies } from "next/headers";
import Link from "next/link";
import AppShell from "./components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import {
  ArrowDownLeft,
  CreditCard,
  FileText,
  BarChart3,
  Users,
  Library,
  Split,
  UploadCloud,
} from "lucide-react";

function money(amount: number, currency = "USD") {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function Home() {
  const session = await requireWorkspace();
  const orgWhere = session.isPlatformAdmin ? {} : { organizationId: session.organizationId };

  const [artists, catalogAssets, reports, rows, calculations, payouts, statements] =
    await Promise.all([
      prisma.artist.findMany({ where: orgWhere }),
      prisma.catalogAsset.findMany({ where: orgWhere }),
      prisma.reportImport.findMany({ where: orgWhere, orderBy: { createdAt: "desc" } }),
      prisma.reportRow.findMany({ where: orgWhere }),
      prisma.royaltyCalculation.findMany({
        where: orgWhere,
        include: {
          split: { include: { artist: true, catalogAsset: true } },
          reportRow: true,
        },
      }),
      prisma.payout.findMany({ where: orgWhere }),
      prisma.royaltyStatement.findMany({
        where: orgWhere,
        orderBy: { createdAt: "desc" },
        include: { artist: true },
      }),
    ]);

  const grossRevenue = calculations.reduce((sum, item) => sum + item.grossRevenue, 0);
  const artistOwed = calculations.reduce((sum, item) => sum + item.artistAmount, 0);
  const companyShare = calculations.reduce((sum, item) => sum + item.companyAmount, 0);
  const paid = payouts.filter((p) => p.status === "Paid").reduce((sum, p) => sum + p.amount, 0);
  const pendingPayouts = payouts
    .filter((p) => p.status !== "Paid" && p.status !== "Cancelled")
    .reduce((sum, p) => sum + p.amount, 0);
  const outstanding = artistOwed - paid;

  const matchedRows = rows.filter((row) => row.matchStatus === "Matched").length;
  const matchRate = rows.length ? (matchedRows / rows.length) * 100 : 0;

  const topArtists = artists
    .map((artist) => {
      const artistCalcs = calculations.filter((c) => c.split.artistId === artist.id);
      const revenue = artistCalcs.reduce((sum, c) => sum + c.grossRevenue, 0);
      const royalties = artistCalcs.reduce((sum, c) => sum + c.artistAmount, 0);

      return { id: artist.id, name: artist.name, revenue, royalties };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const releaseMap = new Map<string, number>();
  for (const calc of calculations) {
    const title =
      calc.split.catalogAsset?.title ||
      calc.reportRow.title ||
      calc.split.title ||
      "Unknown Release";
    releaseMap.set(title, (releaseMap.get(title) || 0) + calc.grossRevenue);
  }

  const topReleases = [...releaseMap.entries()]
    .map(([title, revenue]) => ({ title, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const platformMap = new Map<string, number>();
  for (const calc of calculations) {
    const platform = calc.reportRow.platform || "Unknown";
    platformMap.set(platform, (platformMap.get(platform) || 0) + calc.grossRevenue);
  }

  const topPlatforms = [...platformMap.entries()]
    .map(([platform, revenue]) => ({ platform, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const periodMap = new Map<string, number>();
  for (const row of rows) {
    const period = row.period || "Unknown";
    periodMap.set(period, (periodMap.get(period) || 0) + row.revenue);
  }

  const periods = [...periodMap.entries()]
    .map(([period, revenue]) => ({ period, revenue }))
    .sort((a, b) => a.period.localeCompare(b.period))
    .slice(-6);

  const maxPeriodRevenue = Math.max(...periods.map((p) => p.revenue), 1);

  const cookieStore = await cookies();
  const lang = cookieStore.get("luna_lang")?.value === "vi" ? "vi" : "en";
  const t = {
    grossRevenue: lang === "vi" ? "Tổng doanh thu" : "Gross Revenue",
    outstanding: lang === "vi" ? "Còn phải trả" : "Outstanding",
    statements: lang === "vi" ? "Statement" : "Statements",
    matchRate: lang === "vi" ? "Tỷ lệ khớp" : "Match Rate",
    matchedRoyalty: lang === "vi" ? "Doanh thu royalty đã khớp" : "Matched royalty revenue",
    paid: lang === "vi" ? "đã thanh toán" : "paid",
    generatedStatements: lang === "vi" ? "Statement royalty đã tạo" : "Generated royalty statements",
    reportRows: lang === "vi" ? "dòng báo cáo" : "report rows",
    revenueTrend: lang === "vi" ? "Xu hướng doanh thu" : "Revenue Trend",
    lastImported: lang === "vi" ? "Các kỳ đã import gần đây" : "Last imported periods",
    viewReports: lang === "vi" ? "Xem báo cáo →" : "View Reports →",
    quickActions: lang === "vi" ? "Thao tác nhanh" : "Quick Actions",
    uploadReport: lang === "vi" ? "Tải báo cáo lên" : "Upload Report",
    artists: lang === "vi" ? "Nghệ sĩ" : "Artists",
    catalog: lang === "vi" ? "Danh mục" : "Catalog",
    reports: lang === "vi" ? "Báo cáo" : "Reports",
    revenueSplits: lang === "vi" ? "Chia doanh thu" : "Revenue Splits",
    topArtists: lang === "vi" ? "Nghệ sĩ nổi bật" : "Top Artists",
    recentStatements: lang === "vi" ? "Statement gần đây" : "Recent Statements",
    noStatements: lang === "vi" ? "Chưa có statement nào." : "No statements generated yet.",
    heroTitle: lang === "vi" ? "Quản lý doanh thu, royalty & thanh toán trong một nơi" : "Manage Revenue, Royalties & Payouts in One Place",
    heroDesc: lang === "vi" ? "Theo dõi doanh thu catalog, tự động chia royalty, tạo statement và quản lý nghĩa vụ thanh toán cho mảng âm nhạc." : "Track catalog income, automate royalty splits, generate statements and monitor payout obligations across your music business.",
  };

  const stats = [
    {
      title: t.grossRevenue,
      value: money(grossRevenue),
      note: t.matchedRoyalty,
      icon: ArrowDownLeft,
    },
    {
      title: t.outstanding,
      value: money(outstanding),
      note: `${money(paid)} paid`,
      icon: CreditCard,
    },
    {
      title: t.statements,
      value: String(statements.length),
      note: t.generatedStatements,
      icon: FileText,
    },
    {
      title: t.matchRate,
      value: `${matchRate.toFixed(1)}%`,
      note: `${matchedRows}/${rows.length} report rows`,
      icon: BarChart3,
    },
  ];

  const modules = [
    { name: t.uploadReport, href: "/reports/upload", icon: UploadCloud },
    { name: t.artists, href: "/artists", icon: Users },
    { name: t.catalog, href: "/catalog", icon: Library },
    { name: t.revenueSplits, href: "/splits", icon: Split },
  ];

  return (
    <AppShell>
      <div className="mb-8 flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Luna Revenue OS
          </div>

          <h1 className="mt-3 max-w-5xl text-5xl font-black tracking-[-0.06em] text-white">
            {t.heroTitle}
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">
            {t.heroDesc}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-4">
          <div>
            <div className="text-xs uppercase text-white/30">Artists</div>
            <div className="mt-1 text-2xl font-black text-pink-300">{artists.length}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-white/30">Catalog</div>
            <div className="mt-1 text-2xl font-black text-white">{catalogAssets.length}</div>
          </div>
          <div>
            <div className="text-xs uppercase text-white/30">Reports</div>
            <div className="mt-1 text-2xl font-black text-white">{reports.length}</div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 shadow-[0_0_35px_rgba(236,72,153,.06)]">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500/10 text-pink-300">
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-white/35">{item.title}</div>
              <div className="mt-3 text-3xl font-black tracking-tight text-white">{item.value}</div>
              <div className="mt-2 text-sm text-pink-200/55">{item.note}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black">{t.revenueTrend}</h2>
              <p className="mt-1 text-sm text-white/35">{t.lastImported}</p>
            </div>
            <Link href="/reports" className="text-sm font-bold text-pink-300 hover:underline">
              {t.viewReports}
            </Link>
          </div>

          <div className="flex h-72 items-end gap-3 rounded-2xl border border-pink-400/10 bg-black/25 p-5">
            {periods.length === 0 ? (
              <div className="flex h-full w-full items-center justify-center text-white/35">
                No revenue data yet.
              </div>
            ) : (
              periods.map((item) => (
                <div key={item.period} className="flex h-full flex-1 flex-col justify-end">
                  <div
                    className="rounded-t-2xl bg-gradient-to-t from-pink-500 to-violet-400 shadow-[0_0_25px_rgba(236,72,153,.25)]"
                    style={{ height: `${Math.max((item.revenue / maxPeriodRevenue) * 100, 5)}%` }}
                  />
                  <div className="mt-3 truncate text-center text-xs text-white/35">{item.period}</div>
                  <div className="mt-1 truncate text-center text-xs font-bold text-pink-200">
                    ${Math.round(item.revenue).toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <h2 className="text-xl font-black">{t.quickActions}</h2>
          <div className="mt-5 grid gap-3">
            {modules.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-2xl border border-pink-400/10 bg-black/25 p-4 transition hover:bg-pink-500/10"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 text-pink-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="font-black">{item.name}</div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <h2 className="text-xl font-black">{t.topArtists}</h2>
          <div className="mt-5 space-y-3">
            {topArtists.map((artist, index) => (
              <Link
                key={artist.id}
                href={`/artists/${artist.id}`}
                className="grid grid-cols-[36px_1fr_110px] items-center gap-3 rounded-2xl bg-black/25 p-3 transition hover:bg-pink-500/10"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500/10 text-sm font-black text-pink-300">
                  {index + 1}
                </div>
                <div>
                  <div className="font-black">{artist.name}</div>
                  <div className="text-xs text-white/35">Royalties {money(artist.royalties)}</div>
                </div>
                <div className="text-right font-black text-pink-300">{money(artist.revenue)}</div>
              </Link>
            ))}
            {topArtists.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-white/35">No artist revenue yet.</div>}
          </div>
        </section>

        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <h2 className="text-xl font-black">Top Releases</h2>
          <div className="mt-5 space-y-3">
            {topReleases.map((item, index) => (
              <div key={item.title} className="grid grid-cols-[36px_1fr_110px] items-center gap-3 rounded-2xl bg-black/25 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-black text-violet-300">
                  {index + 1}
                </div>
                <div className="truncate font-black">{item.title}</div>
                <div className="text-right font-black text-pink-300">{money(item.revenue)}</div>
              </div>
            ))}
            {topReleases.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-white/35">No release revenue yet.</div>}
          </div>
        </section>

        <section className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <h2 className="text-xl font-black">Top Platforms</h2>
          <div className="mt-5 space-y-3">
            {topPlatforms.map((item, index) => (
              <div key={item.platform} className="grid grid-cols-[36px_1fr_110px] items-center gap-3 rounded-2xl bg-black/25 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-500/10 text-sm font-black text-pink-300">
                  {index + 1}
                </div>
                <div className="truncate font-black">{item.platform}</div>
                <div className="text-right font-black text-pink-300">{money(item.revenue)}</div>
              </div>
            ))}
            {topPlatforms.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-white/35">No platform revenue yet.</div>}
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black">{t.recentStatements}</h2>
          <Link href="/statements" className="text-sm font-bold text-pink-300 hover:underline">
            View All →
          </Link>
        </div>

        <div className="space-y-3">
          {statements.slice(0, 5).map((statement) => (
            <Link
              key={statement.id}
              href={`/statements/${statement.id}`}
              className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/25 p-4 transition hover:bg-pink-500/10 md:grid-cols-[1fr_120px_140px_140px]"
            >
              <div>
                <div className="font-black">{statement.artist.name}</div>
                <div className="mt-1 text-sm text-white/40">Period {statement.period}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Status</div>
                <div className="mt-1 font-black">{statement.status}</div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Artist</div>
                <div className="mt-1 font-black text-pink-300">
                  {money(statement.artistAmount, statement.currency)}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Outstanding</div>
                <div className="mt-1 font-black">
                  {money(statement.outstanding, statement.currency)}
                </div>
              </div>
            </Link>
          ))}

          {statements.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
              No statements generated yet.
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
