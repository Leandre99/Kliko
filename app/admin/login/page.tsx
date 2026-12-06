export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  return (
    <form action="/api/admin/login" method="post" className="max-w-sm mx-auto mt-16 rounded-[22px] bg-[var(--bg)] p-7 border border-line">
      <h1 className="text-3xl font-extrabold">Connexion</h1>
      <label htmlFor="password" className="label mt-6">Mot de passe admin</label>
      <input id="password" name="password" type="password" required className="field" autoFocus />
      {e && <p className="mt-3 text-coral font-semibold">Mot de passe incorrect.</p>}
      <button className="btn btn-cobalt w-full mt-5">Entrer</button>
    </form>
  );
}
