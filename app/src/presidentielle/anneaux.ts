// Tracé des anneaux (pur, testé) : partagé par les grands anneaux et les mini-anneaux de chapitre.
import type { Comptes, Famille } from "./types";
import { neutres } from "./logique";

/** Arc de couronne (rayon extérieur r, épaisseur th) de a0 à a1 (radians, 0 = midi, sens horaire). */
export function arcCouronne(cx: number, cy: number, r: number, th: number, a0: number, a1: number): string {
  if (a1 - a0 < 0.0005) return "";
  const p = (rr: number, a: number) => `${(cx + rr * Math.sin(a)).toFixed(2)},${(cy - rr * Math.cos(a)).toFixed(2)}`;
  const r0 = r - th;
  // Tour complet : départ et arrivée se confondent, et un arc SVG de longueur nulle ne se dessine pas.
  // Deux demi-cercles dehors, deux dedans en sens inverse (le trou), sans couture.
  if (a1 - a0 > 2 * Math.PI - 0.0005) {
    const m = a0 + Math.PI;
    return `M${p(r, a0)} A${r},${r} 0 0 1 ${p(r, m)} A${r},${r} 0 0 1 ${p(r, a0)} Z M${p(r0, a0)} A${r0},${r0} 0 0 0 ${p(r0, m)} A${r0},${r0} 0 0 0 ${p(r0, a0)} Z`;
  }
  const lg = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r, a0)} A${r},${r} 0 ${lg} 1 ${p(r, a1)} L${p(r0, a1)} A${r0},${r0} 0 ${lg} 0 ${p(r0, a0)} Z`;
}

/** Les trois segments (c, t, n) d'un anneau qui fait le tour de son propre total. */
export function segmentsAnneau(cx: number, cy: number, r: number, th: number, k: Comptes, ecart: number): Record<Famille, string> {
  const v: Record<Famille, number> = { c: k.c, t: k.t, n: neutres(k) };
  const tot = v.c + v.t + v.n;
  let a = 0;
  const out = { c: "", t: "", n: "" } as Record<Famille, string>;
  (["c", "t", "n"] as Famille[]).forEach((f) => {
    const a1 = a + 2 * Math.PI * (tot ? v[f] / tot : 0);
    const gap = v[f] === tot ? 0 : ecart;
    out[f] = v[f] ? arcCouronne(cx, cy, r, th, a + gap, a1 - gap) : "";
    a = a1;
  });
  return out;
}
