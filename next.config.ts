import type { NextConfig } from "next";

/**
 * Export STATIQUE (ADR-002) : l'appli est un ensemble de pages HTML/JS/CSS sans serveur Node.
 * C'est ce qui permet de l'embarquer dans l'APK Android (Capacitor), de la servir comme PWA sur le PC
 * et de l'ouvrir dans une plaque de Clara. Toute logique serveur passe par la base (Supabase, RLS).
 * N'ajoute ni route API ni fonction serveur dynamique : le build échouerait (`output: "export"`).
 */
const nextConfig: NextConfig = {
  output: "export",
  // Sous-dossier d'hébergement (ADR-016) : vide pour l'APK et le PC ; « /anglais » pour la copie servie par Clara.
  basePath: process.env.NEXT_PUBLIC_BASE || undefined,
  trailingSlash: true, // /calendrier/index.html : Capacitor sert des fichiers, pas des routes
  images: { unoptimized: true }, // pas d'optimiseur d'images sans serveur
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
