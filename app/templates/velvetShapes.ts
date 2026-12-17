import type { CSSProperties } from "react";

/**
 * Shapes for the Velvet template (cakes, desserts and patisserie): the
 * scalloped edge of a cake doily or a pastry box, used for seals, photo
 * frames, the map and the header and footer edges. Generated as SVG paths so
 * the scallops stay perfectly round at any size.
 */

/** A circle with `n` round scallops around it, centred in a `size` box. */
export function scallopCircle(size: number, n = 24): string {
  const c = size / 2;
  // Room for the scallops to bulge out without leaving the box.
  const r = c / (1 + Math.sin(Math.PI / n) * 1.05);
  const chord = 2 * r * Math.sin(Math.PI / n);
  const bump = (chord / 2) * 1.05;
  const pt = (i: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return `${(c + r * Math.cos(a)).toFixed(2)} ${(c + r * Math.sin(a)).toFixed(2)}`;
  };
  let d = `M${pt(0)}`;
  for (let i = 1; i <= n; i++) d += `A${bump.toFixed(2)} ${bump.toFixed(2)} 0 0 1 ${pt(i)}`;
  return `${d}Z`;
}

/** A rectangle with half-round scallops along every edge (like a doily-cut photo). */
export function scallopRect(w: number, h: number, step = 24): string {
  const r = step / 2;
  const nx = Math.max(2, Math.round((w - step) / step));
  const ny = Math.max(2, Math.round((h - step) / step));
  const sx = (w - step) / nx;
  const sy = (h - step) / ny;
  let d = `M${r} ${r}`;
  for (let i = 1; i <= nx; i++) d += `A${(sx / 2).toFixed(2)} ${r} 0 0 1 ${(r + i * sx).toFixed(2)} ${r}`;
  for (let i = 1; i <= ny; i++) d += `A${r} ${(sy / 2).toFixed(2)} 0 0 1 ${w - r} ${(r + i * sy).toFixed(2)}`;
  for (let i = 1; i <= nx; i++) d += `A${(sx / 2).toFixed(2)} ${r} 0 0 1 ${(w - r - i * sx).toFixed(2)} ${h - r}`;
  for (let i = 1; i <= ny; i++) d += `A${r} ${(sy / 2).toFixed(2)} 0 0 1 ${r} ${(h - r - i * sy).toFixed(2)}`;
  return `${d}Z`;
}

/** A CSS mask (data URL) from one path, for `style={{ maskImage }}`. */
export function pathMask(path: string, w: number, h: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${path}"/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

/** Photo frame masks, made once. The boxes match the aspect ratios used in the layouts. */
export const masks = {
  /** 4:5 portrait. */
  portrait: pathMask(scallopRect(400, 500, 26), 400, 500),
  /** 16:10 landscape (the map). */
  landscape: pathMask(scallopRect(800, 500, 30), 800, 500),
  /** Round seal. */
  seal: pathMask(scallopCircle(200, 28), 200, 200),
};

/** A scalloped edge along the top or bottom of a band, in the given colour (CSS background). */
export function scallopEdge(color: string, side: "top" | "bottom", size = 22): CSSProperties {
  const r = size / 2;
  return {
    height: `${r}px`,
    backgroundImage: `radial-gradient(circle at 50% ${side === "bottom" ? "0" : "100%"}, ${color} ${r - 0.5}px, transparent ${r}px)`,
    backgroundSize: `${size}px ${r}px`,
    backgroundRepeat: "repeat-x",
    backgroundPosition: "center",
  };
}

/** Splits a heading into two lines of about equal length (the second is set in italics). */
export function splitHeading(text: string): [string, string] {
  const words = text.trim().split(/\s+/);
  if (words.length < 3) return [text, ""];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

/** I, II, III, IV... for the seals and the mobile navigation. */
export function roman(n: number): string {
  const map: [number, string][] = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of map) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}
