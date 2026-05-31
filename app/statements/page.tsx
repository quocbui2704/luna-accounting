import AppShell from "../components/AppShell";

export default function StatementsPage() {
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
          Statement module is online.
        </p>
      </div>
    </AppShell>
  );
}
