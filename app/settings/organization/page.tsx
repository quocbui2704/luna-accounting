import AppShell from "@/app/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/auth/require-session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { updateOrganizationSettings } from "./actions";

export default async function OrganizationSettingsPage() {
  const session = await requireWorkspace();

  if (session.isPlatformAdmin || !session.organizationId) {
    redirect("/platform");
  }

  const org = await prisma.organization.findUnique({
    where: { id: session.organizationId },
  });

  if (!org) {
    redirect("/login");
  }

  return (
    <AppShell>
      <div>
        <Link href="/settings" className="text-sm font-bold text-pink-300 hover:underline">
          ← Back to Settings
        </Link>

        <div className="mt-5 text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
          Workspace Settings
        </div>

        <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
          Organization
        </h1>

        <p className="mt-3 max-w-3xl text-white/45">
          Manage workspace branding, default currency and company profile.
        </p>
      </div>

      <form
        action={updateOrganizationSettings}
        className="mt-8 grid gap-4 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-6 md:grid-cols-2"
      >
        <div>
          <label className="mb-2 block text-xs font-bold uppercase text-white/35">
            Workspace Name
          </label>
          <input name="name" defaultValue={org.name} required />
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase text-white/35">
            Website
          </label>
          <input name="website" defaultValue={org.website || ""} placeholder="https://..." />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-xs font-bold uppercase text-white/35">
            Logo URL
          </label>
          <input name="logoUrl" defaultValue={org.logoUrl || ""} placeholder="https://..." />
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase text-white/35">
            Primary Color
          </label>
          <input name="primaryColor" defaultValue={org.primaryColor} placeholder="#EC4899" />
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase text-white/35">
            Default Currency
          </label>
          <select name="currency" defaultValue={org.currency}>
            <option>USD</option>
            <option>VND</option>
            <option>EUR</option>
            <option>GBP</option>
            <option>BRL</option>
            <option>JPY</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase text-white/35">
            Timezone
          </label>
          <select name="timezone" defaultValue={org.timezone}>
            <option>UTC</option>
            <option>Asia/Ho_Chi_Minh</option>
            <option>America/New_York</option>
            <option>America/Los_Angeles</option>
            <option>Europe/London</option>
            <option>Europe/Berlin</option>
          </select>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-black/25 p-4">
          <div className="text-xs font-bold uppercase text-white/35">Preview</div>
          <div className="mt-3 flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-xl"
              style={{ backgroundColor: org.primaryColor }}
            />
            <div>
              <div className="font-black text-white">{org.name}</div>
              <div className="text-sm text-white/40">{org.plan} Plan</div>
            </div>
          </div>
        </div>

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400 md:col-span-2">
          Save Organization Settings
        </button>
      </form>
    </AppShell>
  );
}
