import Sidebar from "./Sidebar";
import { logout } from "@/app/logout/actions";
import { getCurrentOrgLabel } from "@/lib/auth/current-org";
import LanguageToggle from "./LanguageToggle";
import { getTranslations } from "@/lib/i18n";
import { getLang } from "@/lib/get-lang";

export default async function AppShell({ children }: { children: React.ReactNode }) {
  const org = await getCurrentOrgLabel();
  const t = await getTranslations();
  const lang = await getLang();

  return (
    <main className="min-h-screen bg-[#050008] text-white">
      <div className="flex">
        <Sidebar />

        <section className="min-h-screen flex-1">
          <header className="sticky top-0 z-50 border-b border-pink-400/10 bg-[#050008]/85 backdrop-blur-xl">
            <div className="flex items-center justify-between px-8 py-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.26em] text-pink-400">
                  {org.name}
                </div>
                <div className="text-sm text-white/40">{org.subtitle}</div>
              </div>

              <div className="flex items-center gap-3">
                <LanguageToggle current={lang} />

                <form action={logout}>
                  <button className="rounded-full border border-pink-400/20 bg-pink-500/10 px-4 py-2 text-xs font-black text-pink-100 hover:bg-pink-500/20">
                    {t.logout}
                  </button>
                </form>
              </div>
            </div>
          </header>

          <div className="p-8">
            <div className="mx-auto max-w-[1480px]">{children}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
