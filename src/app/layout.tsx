import type { Metadata, Viewport } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/composants/Navigation";
import { Partage } from "@/composants/Partage";

// Polices embarquées dans l'appli au moment du build (pas de chargement en ligne : l'APK marche hors réseau).
const baloo = Baloo_2({ variable: "--font-titre", subsets: ["latin"], weight: ["600", "800"] });
const nunito = Nunito({ variable: "--font-texte", subsets: ["latin"], weight: ["600", "800"] });

export const metadata: Metadata = {
  title: "My Little English World",
  description: "Apprendre l’anglais en s’amusant",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${baloo.variable} ${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Partage />
        <Navigation />
        {children}
      </body>
    </html>
  );
}
