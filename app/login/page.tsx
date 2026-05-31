import { login } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#050008] p-6 text-white">
      <form
        action={login}
        className="w-full max-w-md rounded-3xl border border-pink-400/10 bg-white/[0.045] p-8 shadow-[0_0_50px_rgba(236,72,153,.12)]"
      >
        <div className="text-xs font-black uppercase tracking-[0.35em] text-pink-400">
          Luna
        </div>

        <h1 className="mt-3 text-4xl font-black tracking-[-0.06em]">
          Sign in
        </h1>

        <p className="mt-2 text-sm text-white/45">
          Access your Luna workspace.
        </p>

        {params?.error && (
          <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-200">
            Login failed. Please check your account.
          </div>
        )}

        <div className="mt-6 space-y-3">
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Password" required />
        </div>

        <button className="mt-6 w-full bg-pink-500 px-4 py-3 font-black uppercase text-white hover:bg-pink-400">
          Login
        </button>
      </form>
    </main>
  );
}
