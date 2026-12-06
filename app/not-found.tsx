import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] grid place-items-center px-4 text-center">
      <div>
        <h1 className="text-5xl font-extrabold">Page introuvable</h1>
        <p className="mt-3 text-soft text-lg">Ce lien n&apos;existe pas ou plus.</p>
        <Link href="/" className="btn btn-cobalt mt-8">Retour à la boutique</Link>
      </div>
    </div>
  );
}
