import type { Palette, Theme } from "./schema";

/**
 * Ready-made colour sets, each with a light and a dark version that keep
 * text readable on their backgrounds. Templates start from one of these.
 */
export const colorSets: { name: string; light: Palette; dark: Palette }[] = [
  {
    name: "Midnight gold",
    light: { primary: "#8a6a2f", onPrimary: "#ffffff", accent: "#c9a96e", bg: "#f7f3ec", surface: "#ffffff", text: "#1b1814", muted: "#6e655a", border: "#e6ded1" },
    dark: { primary: "#c9a96e", onPrimary: "#14110d", accent: "#c9a96e", bg: "#0f0d0b", surface: "#1a1714", text: "#f3ece1", muted: "#a89f92", border: "#2e2923" },
  },
  {
    name: "Tomato",
    light: { primary: "#ff5a1f", onPrimary: "#ffffff", accent: "#ffd23f", bg: "#f6f4f1", surface: "#ffffff", text: "#1d1b19", muted: "#6f6a64", border: "#ebe6df" },
    dark: { primary: "#ff6a33", onPrimary: "#ffffff", accent: "#ffd23f", bg: "#141210", surface: "#1e1b18", text: "#f5f1ec", muted: "#a9a198", border: "#2e2a26" },
  },
  {
    name: "Espresso",
    light: { primary: "#1f1a17", onPrimary: "#f4efe8", accent: "#ff6b3d", bg: "#f4efe8", surface: "#fffcf7", text: "#1f1a17", muted: "#7a7067", border: "#e4dbd0" },
    dark: { primary: "#f4efe8", onPrimary: "#1f1a17", accent: "#ff6b3d", bg: "#16120f", surface: "#201b17", text: "#f4efe8", muted: "#a89d92", border: "#342c26" },
  },
  {
    name: "Garden",
    light: { primary: "#2f5d3a", onPrimary: "#ffffff", accent: "#e9b949", bg: "#f5f3ec", surface: "#ffffff", text: "#1e2a21", muted: "#5e6b61", border: "#e1dfd3" },
    dark: { primary: "#8cc298", onPrimary: "#0f1a12", accent: "#e9b949", bg: "#101611", surface: "#18201a", text: "#eef2ea", muted: "#9aa79c", border: "#26302a" },
  },
  {
    name: "Berry",
    light: { primary: "#9b1d4a", onPrimary: "#ffffff", accent: "#f4a259", bg: "#fbf6f4", surface: "#ffffff", text: "#2a1720", muted: "#77636b", border: "#efe2e0" },
    dark: { primary: "#e0598a", onPrimary: "#1a0b11", accent: "#f4a259", bg: "#170f13", surface: "#21161b", text: "#f6ecef", muted: "#b39aa4", border: "#35252c" },
  },
  {
    name: "Ocean",
    light: { primary: "#0e4d64", onPrimary: "#ffffff", accent: "#5fb7a8", bg: "#f2f6f7", surface: "#ffffff", text: "#13262e", muted: "#5d7079", border: "#dde7ea" },
    dark: { primary: "#5fb7c9", onPrimary: "#08222b", accent: "#5fb7a8", bg: "#0d171b", surface: "#142227", text: "#e8f1f3", muted: "#93a8af", border: "#22343a" },
  },
];

colorSets.push({
  name: "Ember",
  light: { primary: "#c4572e", onPrimary: "#ffffff", accent: "#b98a45", bg: "#fbf7f1", surface: "#ffffff", text: "#221a15", muted: "#74675b", border: "#ebe1d4" },
  dark: { primary: "#e06b3d", onPrimary: "#ffffff", accent: "#d4a862", bg: "#14100d", surface: "#1e1814", text: "#f4ece1", muted: "#ab9d8f", border: "#332a22" },
});

colorSets.push({
  name: "Fizz",
  light: { primary: "#e8175d", onPrimary: "#ffffff", accent: "#7b5cff", bg: "#fff7f0", surface: "#ffffff", text: "#1b1320", muted: "#6f6276", border: "#f0e2e6" },
  dark: { primary: "#ff4f86", onPrimary: "#16101c", accent: "#9d85ff", bg: "#120d18", surface: "#1d1624", text: "#f7f1fa", muted: "#b3a7bd", border: "#30263a" },
});

colorSets.push({
  name: "Bordeaux",
  light: { primary: "#6e1f2b", onPrimary: "#fbf6ee", accent: "#c08a4b", bg: "#f4efe6", surface: "#fbf8f2", text: "#1d1815", muted: "#6f6359", border: "#e2d8ca" },
  dark: { primary: "#e3a0a5", onPrimary: "#1a0c0e", accent: "#c9a061", bg: "#121010", surface: "#1b1716", text: "#f1e9de", muted: "#a3968a", border: "#2f2826" },
});

// Velvet: porcelain and cocoa with a bordeaux ribbon and caramel gold; rose on dark chocolate at night.
colorSets.push({
  name: "Rosewater",
  light: { primary: "#6e2a35", onPrimary: "#fff7f2", accent: "#a5713f", bg: "#f9f2ec", surface: "#fffaf6", text: "#2b1a16", muted: "#7a625b", border: "#eadbd2" },
  dark: { primary: "#e9a8b1", onPrimary: "#2a0f15", accent: "#d6ad7c", bg: "#17100f", surface: "#221917", text: "#f6ebe4", muted: "#b59f97", border: "#3b2c28" },
});

// Basket: crisp white cards on light grey with a fresh green; mint on deep slate at night.
colorSets.push({
  name: "Basil",
  light: { primary: "#08875a", onPrimary: "#ffffff", accent: "#ffb020", bg: "#f5f6f8", surface: "#ffffff", text: "#111827", muted: "#5f6673", border: "#e4e7ec" },
  dark: { primary: "#34d399", onPrimary: "#052e1f", accent: "#fbbf24", bg: "#0b0f14", surface: "#141b23", text: "#f3f4f6", muted: "#9ca3af", border: "#252e3a" },
});

// Umami: sumi ink on washi paper with a vermilion seal; paper-white on ink at night.
colorSets.push({
  name: "Sumi",
  light: { primary: "#c0302a", onPrimary: "#fff8f0", accent: "#a87b35", bg: "#f3eee4", surface: "#fbf8f2", text: "#1b1a18", muted: "#68625a", border: "#ddd4c4" },
  dark: { primary: "#e5534a", onPrimary: "#160b0a", accent: "#d4a85a", bg: "#121110", surface: "#1b1a18", text: "#efe9dd", muted: "#a39b8e", border: "#2e2b27" },
});

// Smoke: butcher paper and charcoal with rust and an amber ember; ember on charcoal at night.
colorSets.push({
  name: "Charcoal",
  light: { primary: "#b23a1d", onPrimary: "#fff4e8", accent: "#c98a1e", bg: "#efe6d8", surface: "#f8f1e6", text: "#1b1714", muted: "#6a5e53", border: "#d8cbb7" },
  dark: { primary: "#e8562a", onPrimary: "#140c08", accent: "#f2b544", bg: "#121010", surface: "#1c1917", text: "#f2e9dc", muted: "#a8998a", border: "#342d27" },
});

export const colorSet = (name: string) => colorSets.find((s) => s.name === name)!;

export const paletteKeys = ["primary", "onPrimary", "accent", "bg", "surface", "text", "muted", "border"] as const;

export function lightPalette(theme: Theme): Palette {
  return Object.fromEntries(paletteKeys.map((k) => [k, theme[k]])) as Palette;
}

const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number];
const mix = (a: string, b: string, t: number) => {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => hex(v + (y[i]! - v) * t)).join("")}`;
};
const luminance = (c: string) => {
  const [r, g, b] = rgb(c).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

/** A dark set worked out from a light one, for themes that have none yet. */
export function deriveDark(light: Palette): Palette {
  const bg = mix("#101010", light.primary, 0.06);
  // A dark main colour is lifted so it still stands out on the dark page.
  const primary = luminance(light.primary) < 0.18 ? mix(light.primary, "#ffffff", 0.45) : light.primary;
  return {
    primary,
    onPrimary: luminance(primary) > 0.35 ? "#111111" : "#ffffff",
    accent: light.accent,
    bg,
    surface: mix(bg, "#ffffff", 0.06),
    text: mix(light.bg, "#ffffff", 0.4),
    muted: mix(light.muted, "#ffffff", 0.35),
    border: mix(bg, "#ffffff", 0.14),
  };
}

export function darkPalette(theme: Theme): Palette {
  return theme.dark ?? deriveDark(lightPalette(theme));
}

/** Whether a light set is in fact dark (used to pick a sensible default). */
export const isDarkPalette = (p: Palette) => luminance(p.bg) < 0.2;
