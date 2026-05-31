import AppShell from "@/app/components/AppShell";
import { uploadRevenueReport } from "./actions";

export default function UploadReportPage() {
  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Import Engine
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Upload Revenue Report
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          Upload CSV reports from DSPs, CMS partners, distributors or internal systems. Luna will match rows to Revenue Splits and calculate artist / company shares automatically.
        </p>
      </div>

      <form
        action={uploadRevenueReport}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-6 md:grid-cols-3"
      >
        <input name="platform" placeholder="Platform: Spotify / YouTube CMS / Meta" />
        <input name="period" placeholder="Period: 2026-05" />
        <input name="file" type="file" accept=".csv" required />

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400 md:col-span-3">
          Upload & Calculate Royalties
        </button>
      </form>

      <div className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
        <div className="text-xs font-bold uppercase tracking-[0.25em] text-pink-300">
          CSV Format
        </div>

        <pre className="mt-4 overflow-x-auto rounded-2xl bg-black/40 p-4 text-sm text-white/60">
{`title,artist,isrc,upc,platform,country,streams,revenue,currency,period
SIU!,Riown,ABC123,893...,Spotify,US,100000,1000,USD,2026-05`}
        </pre>

        <p className="mt-4 text-sm text-white/45">
          Matching priority: ISRC → UPC → Title + Artist.
        </p>
      </div>
    </AppShell>
  );
}
