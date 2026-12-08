export default function LegalPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <article className="wrap py-10 sm:py-14 max-w-3xl">
      <h1 className="text-[clamp(30px,5vw,48px)] font-extrabold">{title}</h1>
      <p className="mt-3 text-sm text-soft">Modèle à compléter avec les informations de ta société et à faire relire avant la mise en ligne.</p>
      <div className="mt-8 space-y-6 text-[17px] leading-relaxed">
        {sections.map(([h, p]) => (
          <section key={h}>
            <h2 className="text-xl font-bold mb-2">{h}</h2>
            <p className="whitespace-pre-line">{p}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
