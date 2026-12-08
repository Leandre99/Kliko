import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { siteUrl } from "@/lib/format";
import { market } from "@/lib/market";

const M = market();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: M.packBuilder ? `${M.brand} · Ton pack de ${M.packSize} abonnements` : `${M.brand} · Cartes cadeaux, abonnements et packs numériques`,
    template: `%s · ${M.brand}`,
  },
  description: M.heroText,
  openGraph: { title: M.brand, description: M.tagline, type: "website", locale: "fr_FR" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1F3BFF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Unbounded:wght@600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
