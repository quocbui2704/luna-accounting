import AppShell from "@/app/components/AppShell";

export default function PortalPage() {
  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Artist Portal
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          My Revenue
        </h1>

        <p className="mt-3 text-white/45">
          Revenue, statements and payout access.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-pink-400/10 bg-white/[0.04] p-5">
          <div className="text-xs uppercase text-white/35">Outstanding</div>
          <div className="mt-3 text-4xl font-black">$0</div>
        </div>

        <div className="rounded-3xl border border-pink-400/10 bg-white/[0.04] p-5">
          <div className="text-xs uppercase text-white/35">Paid</div>
          <div className="mt-3 text-4xl font-black">$0</div>
        </div>

        <div className="rounded-3xl border border-pink-400/10 bg-white/[0.04] p-5">
          <div className="text-xs uppercase text-white/35">Statements</div>
          <div className="mt-3 text-4xl font-black">0</div>
        </div>
      </div>
    </AppShell>
  );
}
