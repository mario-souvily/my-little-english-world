"use client";
/**
 * Celebration.tsx — Feu d'artifice (et ballons qui éclatent) à la fin d'un jeu (demande de Mario, 21/12/2026).
 *
 * POURQUOI : encourager l'enfant à chaque fin de partie. 3 étoiles : gros feu d'artifice + ballons qui éclatent ;
 * 2 étoiles : feu d'artifice plus court, sans ballons ; 1 étoile : AUCUN feu d'artifice (Bravo.tsx montre des cœurs).
 * COMMENT : un seul <canvas> plein écran posé par-dessus la page, qui ne bloque pas les touches (pointer-events-none).
 * Les particules sont dans des tableaux de travail (pas d'état React : pas de redessin de l'écran à chaque image).
 * L'animation s'arrête toute seule quand tout est éteint ; elle est coupée si l'appareil demande « moins de mouvement ».
 * PIÈGE : ne mets pas ces particules dans un useState (60 images/s) ; ne rends pas le canvas cliquable.
 */
import { useEffect, useRef } from "react";
import { sonPop } from "@/metier/sons";

const COULEURS = ["#F5C842", "#F58FB5", "#4A90E2", "#3FAE6E", "#A77BE0", "#F5892A", "#E53935", "#FFFFFF"];
const alea = (a: number, b: number) => a + Math.random() * (b - a);
const choisis = () => COULEURS[Math.floor(Math.random() * COULEURS.length)];

interface Particule { x: number; y: number; vx: number; vy: number; vie: number; max: number; couleur: string; taille: number; }
interface Ballon { x: number; y: number; vy: number; phase: number; couleur: string; eclatA: number; }

export function Celebration({ niveau }: { niveau: 2 | 3 }) {
  const toile = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = toile.current;
    if (!c || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const L = window.innerWidth, H = window.innerHeight;
    c.width = L * dpr; c.height = H * dpr;
    ctx.scale(dpr, dpr);

    const particules: Particule[] = [];
    const ballons: Ballon[] = [];
    const feu = (x: number, y: number, n: number, couleur?: string, vitesse = 5.5) => {
      const base = couleur ?? choisis();
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = alea(1, vitesse);
        particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0, max: alea(45, 85), couleur: couleur ? base : Math.random() < 0.7 ? base : choisis(), taille: alea(2, 3.6) });
      }
    };
    const duree = niveau === 3 ? 5500 : 3500;
    const pas = niveau === 3 ? 380 : 650;
    const t0 = performance.now();
    let prochainFeu = t0 + 200;
    let pops = 0;
    if (niveau === 3) {
      for (let i = 0; i < 9; i++) ballons.push({ x: alea(30, L - 30), y: H + alea(20, 260), vy: alea(1.3, 2.6), phase: alea(0, 6), couleur: choisis(), eclatA: alea(H * 0.12, H * 0.55) });
    }
    let image = 0;
    const boucle = (t: number) => {
      ctx.clearRect(0, 0, L, H);
      if (t - t0 < duree && t >= prochainFeu) {
        feu(alea(L * 0.12, L * 0.88), alea(H * 0.1, H * 0.5), niveau === 3 ? 56 : 42);
        prochainFeu = t + pas * alea(0.7, 1.3);
      }
      for (let i = ballons.length - 1; i >= 0; i--) {
        const b = ballons[i];
        b.y -= b.vy;
        const x = b.x + Math.sin(b.phase + t / 600) * 14;
        if (b.y <= b.eclatA) {
          feu(x, b.y, 26, b.couleur, 4.5);
          if (pops++ % 2 === 0) sonPop();
          ballons.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = "#8A97A8"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, b.y + 30); ctx.quadraticCurveTo(x - 6, b.y + 48, x, b.y + 64); ctx.stroke();
        ctx.fillStyle = b.couleur;
        ctx.beginPath(); ctx.ellipse(x, b.y, 21, 28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x, b.y + 27); ctx.lineTo(x - 5, b.y + 36); ctx.lineTo(x + 5, b.y + 36); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath(); ctx.ellipse(x - 8, b.y - 10, 5, 9, -0.4, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = particules.length - 1; i >= 0; i--) {
        const p = particules[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.vx *= 0.985; p.vy *= 0.985; p.vie++;
        if (p.vie >= p.max) { particules.splice(i, 1); continue; }
        ctx.globalAlpha = 1 - p.vie / p.max;
        ctx.fillStyle = p.couleur;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.taille, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (t - t0 < duree || particules.length > 0 || ballons.length > 0) image = requestAnimationFrame(boucle);
      else ctx.clearRect(0, 0, L, H);
    };
    image = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(image);
  }, [niveau]);
  return <canvas ref={toile} aria-hidden="true" className="fixed inset-0 w-screen h-screen pointer-events-none z-50" />;
}
