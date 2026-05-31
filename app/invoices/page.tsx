import AppShell from "../components/AppShell";

export default function Page() {
  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Accounting
        </div>

        <h1 className="mt-3 text-5xl font-black capitalize tracking-[-0.06em] text-white">
          invoices
        </h1>

        <p className="mt-3 max-w-2xl text-white/45">
          This module is ready for the next implementation phase.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-pink-400/10 bg-white/[0.045] p-8">
        <div className="text-white/50">
          Coming next: database schema, forms, approvals, uploads and reports.
        </div>
      </div>
    </AppShell>
  );
}
