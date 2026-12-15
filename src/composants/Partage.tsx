"use client";
/** Partage.tsx — Démarre la synchronisation entre appareils (partage.ts) ; n'affiche rien. Monté dans layout.tsx. */
import { useEffect } from "react";
import { demarrerPartage } from "@/donnees/partage";

export function Partage() {
  useEffect(() => demarrerPartage(), []);
  return null;
}
