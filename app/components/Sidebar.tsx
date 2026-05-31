import Link from "next/link";
import { PlayCircle, FileSpreadsheet, Library, Users,
  LayoutDashboard,
  ReceiptText,
  FileText,
  CreditCard,
  Split,
  BarChart3,
  Settings,
} from "lucide-react";

const menu = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Transactions", href: "/transactions", icon: ReceiptText },
  { name: "Artists", href: "/artists", icon: Users },
  { name: "Catalog", href: "/catalog", icon: Library },
  { name: "Invoices", href: "/invoices", icon: FileText },
  { name: "Payouts", href: "/payouts", icon: CreditCard },
  { name: "Statements", href: "/statements", icon: FileSpreadsheet },
  { name: "Royalty Runs", href: "/runs", icon: PlayCircle },
  { name: "Revenue Splits", href: "/splits", icon: Split },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Health", href: "/reports/health", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="sticky top-0 h-screen w-72 shrink-0 border-r border-pink-400/10 bg-[#08020c] px-5 py-6">
      <div className="mb-10 px-3">
        <div className="text-xs font-black uppercase tracking-[0.35em] text-pink-400">
          LUNA
        </div>

        <div className="mt-2 text-2xl font-black tracking-[-0.04em] text-white">
          Accounting
        </div>

        <div className="mt-4 rounded-full bg-pink-500/10 px-3 py-1 text-xs font-semibold text-pink-200">
          Soul Music Group
        </div>
      </div>

      <nav className="space-y-1">
        {menu.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/55 transition hover:bg-pink-500/10 hover:text-pink-100"
            >
              <Icon className="h-4 w-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
