import { getLang } from "@/lib/get-lang";
import AppShell from "../components/AppShell";
import { prisma } from "@/lib/prisma";
import { createTransaction, deleteTransaction } from "./actions";

type TransactionWithRelations = {
  id: string;
  type: string;
  amount: number;
  currency: string;
  description: string | null;
  category: { name: string } | null;
  counterparty: { name: string } | null;
};

function money(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString()}`;
}

export default async function TransactionsPage() {
  const lang = await getLang();

  const t = {
    title: lang === "vi" ? "Giao dịch" : "Transactions",
    desc:
      lang === "vi"
        ? "Theo dõi doanh thu, chi phí, tham chiếu, đối tác và danh mục kế toán."
        : "Track income, expenses, references, partners and accounting categories.",
    cashIn: lang === "vi" ? "Tiền vào" : "Cash In",
    cashOut: lang === "vi" ? "Tiền ra" : "Cash Out",
    net: lang === "vi" ? "Số dư ròng" : "Net",
    income: lang === "vi" ? "Thu" : "Income",
    expense: lang === "vi" ? "Chi" : "Expense",
    amount: lang === "vi" ? "Số tiền" : "Amount",
    category: lang === "vi" ? "Danh mục" : "Category",
    partner: lang === "vi" ? "Nghệ sĩ / Đối tác / Nhà cung cấp" : "Artist / Partner / Vendor",
    description: lang === "vi" ? "Mô tả / Tham chiếu" : "Description / Reference",
    add: lang === "vi" ? "Thêm giao dịch" : "Add Transaction",
    recent: lang === "vi" ? "Giao dịch gần đây" : "Recent Transactions",
    records: lang === "vi" ? "bản ghi" : "records",
    type: lang === "vi" ? "Loại" : "Type",
    delete: lang === "vi" ? "Xoá" : "Delete",
    noData: lang === "vi" ? "Chưa có giao dịch." : "No transactions yet.",
    uncategorized: lang === "vi" ? "Chưa phân loại" : "Uncategorized",
    noCounterparty: lang === "vi" ? "Không có đối tác" : "No counterparty",
  };

  const [transactions, categories] = await Promise.all([
    prisma.transaction.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        counterparty: true,
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  const typedTransactions = transactions as TransactionWithRelations[];

  const income = typedTransactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expense = typedTransactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const net = income - expense;

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Luna Ledger
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            {t.title}
          </h1>

          <p className="mt-3 max-w-3xl text-white/45">{t.desc}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-emerald-400/10 bg-emerald-500/[0.04] p-6">
          <div className="text-xs font-bold uppercase text-white/35">{t.cashIn}</div>
          <div className="mt-3 text-3xl font-black">{money(income, "USD")}</div>
        </div>

        <div className="rounded-3xl border border-red-400/10 bg-red-500/[0.06] p-6">
          <div className="text-xs font-bold uppercase text-white/35">{t.cashOut}</div>
          <div className="mt-3 text-3xl font-black">{money(expense, "USD")}</div>
        </div>

        <div className="rounded-3xl border border-pink-400/10 bg-white/[0.045] p-6">
          <div className="text-xs font-bold uppercase text-white/35">{t.net}</div>
          <div className="mt-3 text-3xl font-black text-pink-300">{money(net, "USD")}</div>
        </div>
      </div>

      <form
        action={createTransaction}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-5 md:grid-cols-5"
      >
        <select name="type" className="rounded-xl border border-pink-400/15 bg-black/25 px-4 py-3 text-white">
          <option value="Income">{t.income}</option>
          <option value="Expense">{t.expense}</option>
        </select>

        <input
          name="amount"
          type="number"
          step="0.001"
          placeholder={t.amount}
          className="rounded-xl border border-pink-400/15 bg-black/25 px-4 py-3 text-white"
          required
        />

        <input
          name="currency"
          defaultValue="USD"
          className="rounded-xl border border-pink-400/15 bg-black/25 px-4 py-3 text-white"
          required
        />

        <select name="categoryId" className="rounded-xl border border-pink-400/15 bg-black/25 px-4 py-3 text-white">
          <option value="">{t.category}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          name="counterpartyName"
          placeholder={t.partner}
          className="rounded-xl border border-pink-400/15 bg-black/25 px-4 py-3 text-white"
        />

        <input
          name="description"
          placeholder={t.description}
          className="rounded-xl border border-pink-400/15 bg-black/25 px-4 py-3 text-white md:col-span-4"
        />

        <button className="rounded-xl bg-pink-500 px-4 py-3 text-sm font-black uppercase text-white hover:bg-pink-400">
          {t.add}
        </button>
      </form>

      <section className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">{t.recent}</h2>
          <div className="text-sm text-white/35">
            {typedTransactions.length} {t.records}
          </div>
        </div>

        <div className="space-y-3">
          {typedTransactions.map((item) => (
            <div
              key={item.id}
              className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/25 p-4 md:grid-cols-[1fr_130px_160px_120px]"
            >
              <div>
                <div className="font-black">
                  {item.description || `${item.type.toLowerCase()} • ${item.counterparty?.name || t.noCounterparty}`}
                </div>
                <div className="mt-1 text-sm text-white/40">
                  {item.counterparty?.name || t.noCounterparty} · {item.category?.name || t.uncategorized}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">{t.type}</div>
                <div className={`mt-1 font-black ${item.type === "Income" ? "text-emerald-300" : "text-red-300"}`}>
                  {item.type === "Income" ? t.income : t.expense}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">{t.amount}</div>
                <div className="mt-1 font-black">{money(item.amount, item.currency)}</div>
              </div>

              <form action={async () => {
                "use server";
                await deleteTransaction(item.id);
              }}>
                <button className="rounded-xl bg-red-500/15 px-4 py-2 text-xs font-black uppercase text-red-100 hover:bg-red-500/25">
                  {t.delete}
                </button>
              </form>
            </div>
          ))}

          {typedTransactions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
              {t.noData}
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
