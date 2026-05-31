import AppShell from "../components/AppShell";
import { prisma } from "@/lib/prisma";
import { createTransaction, deleteTransaction } from "./actions";

type CategoryItem = {
  id: string;
  name: string;
  type: string;
};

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
    .filter((item: TransactionWithRelations) => item.type === "Income")
    .reduce((sum: number, item: TransactionWithRelations) => sum + item.amount, 0);

  const expense = typedTransactions
    .filter((item: TransactionWithRelations) => item.type === "Expense")
    .reduce((sum: number, item: TransactionWithRelations) => sum + item.amount, 0);

  const net = income - expense;

  return (
    <AppShell>
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <div className="text-sm font-bold uppercase tracking-[0.28em] text-pink-400">
            Luna Ledger
          </div>

          <h1 className="mt-3 text-5xl font-black tracking-[-0.06em] text-white">
            Transactions
          </h1>

          <p className="mt-3 max-w-2xl text-white/45">
            Track income, expenses, references, partners and accounting categories.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-emerald-400/10 bg-emerald-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Cash In</div>
          <div className="mt-3 text-3xl font-black text-white">{money(income, "USD")}</div>
        </div>

        <div className="rounded-2xl border border-red-400/10 bg-red-500/[0.06] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Cash Out</div>
          <div className="mt-3 text-3xl font-black text-white">{money(expense, "USD")}</div>
        </div>

        <div className="rounded-2xl border border-pink-400/10 bg-white/[0.045] p-5">
          <div className="text-xs font-bold uppercase text-white/35">Net</div>
          <div className="mt-3 text-3xl font-black text-pink-300">{money(net, "USD")}</div>
        </div>
      </div>

      <form
        action={createTransaction}
        className="mt-8 grid gap-3 rounded-3xl border border-pink-400/10 bg-white/[0.045] p-5 md:grid-cols-5"
      >
        <select name="type" defaultValue="Income">
          <option>Income</option>
          <option>Expense</option>
          <option>Transfer</option>
        </select>

        <input name="amount" type="number" step="0.01" placeholder="Amount" required />

        <input name="currency" defaultValue="USD" placeholder="Currency" />

        <select name="categoryId" defaultValue="">
          <option value="">Category</option>
          {(categories as CategoryItem[]).map((category: CategoryItem) => (
            <option key={category.id} value={category.id}>
              {category.name} · {category.type}
            </option>
          ))}
        </select>

        <input name="counterpartyName" placeholder="Artist / Partner / Vendor" />

        <input
          name="description"
          placeholder="Description / Reference"
          className="md:col-span-4"
        />

        <button className="bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          Add Transaction
        </button>
      </form>

      <div className="mt-8 rounded-3xl border border-pink-400/10 bg-white/[0.035] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">Recent Transactions</h2>
          <div className="text-sm text-white/35">{typedTransactions.length} records</div>
        </div>

        <div className="space-y-3">
          {typedTransactions.map((item: TransactionWithRelations) => (
            <div
              key={item.id}
              className="grid gap-4 rounded-2xl border border-pink-400/10 bg-black/30 p-4 md:grid-cols-[1fr_160px_160px_120px]"
            >
              <div>
                <div className="font-black text-white">
                  {item.description || "Untitled Transaction"}
                </div>

                <div className="mt-1 text-sm text-white/45">
                  {item.counterparty?.name || "No counterparty"} · {item.category?.name || "Uncategorized"}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Type</div>
                <div className={item.type === "Income" ? "font-bold text-emerald-300" : "font-bold text-red-300"}>
                  {item.type}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase text-white/30">Amount</div>
                <div className="font-black text-white">
                  {money(item.amount, item.currency)}
                </div>
              </div>

              <form
                action={async () => {
                  "use server";
                  await deleteTransaction(item.id);
                }}
              >
                <button className="w-full bg-red-500/10 px-3 py-2 text-xs font-black uppercase text-red-300 hover:bg-red-500/20">
                  Delete
                </button>
              </form>
            </div>
          ))}

          {typedTransactions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-white/35">
              No transactions yet.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
