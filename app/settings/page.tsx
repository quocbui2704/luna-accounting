import AppShell from "../components/AppShell";
import Link from "next/link";

export default function SettingsPage() {
  return (
    <AppShell>
      <div>
        <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Luna Settings
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Settings
        </h1>

        <p className="mt-3 max-w-2xl text-white/45">
          Manage organization, team, billing and workspace configuration.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Link
          href="/settings/team"
          className="rounded-3xl border border-pink-400/10 bg-white/[0.045] p-6 transition hover:bg-pink-500/10"
        >
          <div className="text-xs font-bold uppercase tracking-[0.25em] text-pink-300">
            Team
          </div>
          <div className="mt-3 text-2xl font-black text-white">
            Manage Users
          </div>
          <p className="mt-2 text-sm text-white/45">
            Add finance, manager, viewer or artist users.
          </p>
        </Link>

        <div className="rounded-3xl border border-pink-400/10 bg-white/[0.035] p-6">
          <div className="text-xs font-bold uppercase tracking-[0.25em] text-pink-300">
            Billing
          </div>
          <div className="mt-3 text-2xl font-black text-white">
            Coming Soon
          </div>
          <p className="mt-2 text-sm text-white/45">
            Plans, usage and invoices.
          </p>
        </div>

        <Link
          href="/settings/organization"
          className="rounded-3xl border border-pink-400/10 bg-white/[0.045] p-6 transition hover:bg-pink-500/10"
        >
          <div className="text-xs font-bold uppercase tracking-[0.25em] text-pink-300">
            Organization
          </div>
          <div className="mt-3 text-2xl font-black text-white">
            Workspace Profile
          </div>
          <p className="mt-2 text-sm text-white/45">
            Logo, color, currency and company details.
          </p>
        </Link>
      </div>
    </AppShell>
  );
}
