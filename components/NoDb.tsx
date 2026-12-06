export default function NoDb() {
  return (
    <div className="rounded-[22px] bg-[var(--bg)] p-8 border border-line max-w-2xl">
      <h1 className="text-2xl font-extrabold">Base de données non branchée</h1>
      <p className="mt-3 text-soft">Ajoute SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans les variables d&apos;environnement, puis exécute supabase/schema.sql. Le guide est dans le README.</p>
    </div>
  );
}
