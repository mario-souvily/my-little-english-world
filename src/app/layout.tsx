import type { Metadata, Viewport } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/composants/Navigation";
import { Partage } from "@/composants/Partage";
import { APPLI_GRANDS, NOM_APPLI } from "@/metier/appli";

// Polices embarquées dans l'appli au moment du build (pas de chargement en ligne : l'APK marche hors réseau).
const baloo = Baloo_2({ variable: "--font-titre", subsets: ["latin"], weight: ["600", "800"] });
const nunito = Nunito({ variable: "--font-texte", subsets: ["latin"], weight: ["600", "800"] });

export const metadata: Metadata = {
  title: NOM_APPLI, // deux applis dans le dépôt (appli.ts, ADR-039)
  description: APPLI_GRANDS ? "L’anglais de 9 à 15 ans, palier par palier" : "Apprendre l’anglais en s’amusant",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${baloo.variable} ${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col" style={APPLI_GRANDS ? { background: "#0E1730" } : undefined /* fond sombre de My English World (ADR-039) */}>
        <Partage />
        <Navigation />
        {children}
      </body>
    </html>
  );
}
