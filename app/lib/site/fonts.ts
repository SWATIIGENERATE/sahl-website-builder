/**
 * Fonts a site can use. All are free Google Fonts. A site's theme stores the
 * CSS font stack; this catalog knows how to load each family and how to show
 * it in the builder. Only the fonts a page actually uses are downloaded.
 */
export type FontCategory = "serif" | "sans" | "display" | "script";

export interface FontDef {
  family: string;
  category: FontCategory;
  /** Google Fonts css2 axis spec, e.g. "wght@400..800". Empty for single-weight fonts. */
  axes: string;
  /** Short description shown in the picker. */
  note: string;
  /** True when it reads well in paragraphs (offered for body text). */
  body?: boolean;
}

const fallback: Record<FontCategory, string> = {
  serif: "Georgia, 'Times New Roman', serif",
  sans: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  display: "system-ui, sans-serif",
  script: "cursive",
};

export const fontCatalog: FontDef[] = [
  // Serif
  { family: "Cormorant Garamond", category: "serif", axes: "wght@400;500;600;700", note: "Elegant, high contrast" },
  { family: "Playfair Display", category: "serif", axes: "wght@400..900", note: "Classic editorial" },
  { family: "Fraunces", category: "serif", axes: "opsz,wght@9..144,300..900", note: "Soft and warm" },
  { family: "DM Serif Display", category: "serif", axes: "", note: "Bold bistro serif" },
  { family: "Bodoni Moda", category: "serif", axes: "opsz,wght@6..96,400..900", note: "Fashion-house luxury" },
  { family: "Cinzel", category: "serif", axes: "wght@400..900", note: "Roman capitals" },
  { family: "Marcellus", category: "serif", axes: "", note: "Refined, carved letters" },
  { family: "Prata", category: "serif", axes: "", note: "Graceful Didone" },
  { family: "Shippori Mincho", category: "serif", axes: "wght@400;500;600;700;800", note: "Calm Japanese Mincho" },
  { family: "Instrument Serif", category: "serif", axes: "ital@0;1", note: "Slim modern editorial" },
  { family: "EB Garamond", category: "serif", axes: "wght@400..800", note: "Timeless book serif", body: true },
  { family: "Lora", category: "serif", axes: "wght@400..700", note: "Friendly reading serif", body: true },
  { family: "Libre Baskerville", category: "serif", axes: "wght@400;700", note: "Traditional, readable", body: true },
  { family: "Amiri", category: "serif", axes: "wght@400;700", note: "Classic, with Arabic", body: true },
  // Sans
  { family: "Geist", category: "sans", axes: "wght@300..800", note: "Sharp and modern", body: true },
  { family: "Inter", category: "sans", axes: "wght@300..800", note: "Neutral and very clear", body: true },
  { family: "Manrope", category: "sans", axes: "wght@300..800", note: "Clean, modern", body: true },
  { family: "DM Sans", category: "sans", axes: "wght@300..800", note: "Geometric, friendly", body: true },
  { family: "Jost", category: "sans", axes: "wght@300..800", note: "Art-deco geometric", body: true },
  { family: "Outfit", category: "sans", axes: "wght@300..800", note: "Rounded, upbeat", body: true },
  { family: "Poppins", category: "sans", axes: "wght@300;400;500;600;700;800", note: "Round geometric", body: true },
  { family: "Plus Jakarta Sans", category: "sans", axes: "wght@300..800", note: "Crisp, contemporary", body: true },
  { family: "Karla", category: "sans", axes: "wght@300..800", note: "Quirky, warm", body: true },
  { family: "Nunito Sans", category: "sans", axes: "wght@300..800", note: "Soft and approachable", body: true },
  { family: "Work Sans", category: "sans", axes: "wght@300..800", note: "Simple, practical", body: true },
  { family: "Montserrat", category: "sans", axes: "wght@300..800", note: "Bold urban classic", body: true },
  { family: "Raleway", category: "sans", axes: "wght@300..800", note: "Light and stylish", body: true },
  { family: "Zen Kaku Gothic New", category: "sans", axes: "wght@300;400;500;700;900", note: "Quiet, Japanese gothic", body: true },
  { family: "Cairo", category: "sans", axes: "wght@300..800", note: "Modern, with Arabic", body: true },
  { family: "Tajawal", category: "sans", axes: "wght@300;400;500;700;800", note: "Clean, with Arabic", body: true },
  // Display
  { family: "Unbounded", category: "display", axes: "wght@400..800", note: "Wide and loud" },
  { family: "Space Grotesk", category: "display", axes: "wght@300..700", note: "Techy, specialty coffee" },
  { family: "Syne", category: "display", axes: "wght@400..800", note: "Artsy, experimental" },
  { family: "Bricolage Grotesque", category: "display", axes: "wght@300..800", note: "Characterful, trendy" },
  { family: "Bebas Neue", category: "display", axes: "", note: "Tall street-food caps" },
  { family: "Anton", category: "display", axes: "", note: "Heavy, condensed" },
  { family: "Archivo Black", category: "display", axes: "", note: "Chunky and bold" },
  { family: "Abril Fatface", category: "display", axes: "", note: "Dramatic poster serif" },
  { family: "Righteous", category: "display", axes: "", note: "Retro diner" },
  { family: "Fredoka", category: "display", axes: "wght@300..700", note: "Playful, for desserts and kids" },
  // Script
  { family: "Pacifico", category: "script", axes: "", note: "Surf-shack brush" },
  { family: "Dancing Script", category: "script", axes: "wght@400..700", note: "Lively handwriting" },
  { family: "Great Vibes", category: "script", axes: "", note: "Formal calligraphy" },
  { family: "Caveat", category: "script", axes: "wght@400..700", note: "Chalkboard notes" },
  { family: "Satisfy", category: "script", axes: "", note: "Casual signature" },
  { family: "Lobster", category: "script", axes: "", note: "Bold retro script" },
];

const byFamily = new Map(fontCatalog.map((f) => [f.family, f]));

/** The CSS font-family value stored in a theme. */
export function fontStack(family: string): string {
  const f = byFamily.get(family);
  return `'${family}', ${fallback[f?.category ?? "sans"]}`;
}

/** First family named in a stack: "'Inter', system-ui" → "Inter". */
export function familyOf(stack: string): string {
  return stack.split(",")[0]!.trim().replace(/^['"]|['"]$/g, "");
}

/** One Google Fonts stylesheet URL for the given families (unknown names are skipped). */
export function googleFontsHref(families: string[]): string | null {
  const parts = [...new Set(families)]
    .map((name) => byFamily.get(name))
    .filter((f): f is FontDef => !!f)
    .map((f) => `family=${f.family.replace(/ /g, "+")}${f.axes ? `:${f.axes}` : ""}`);
  return parts.length ? `https://fonts.googleapis.com/css2?${parts.join("&")}&display=swap` : null;
}

/** Ready-made heading + body pairs for the builder. */
export const fontPairings: { name: string; heading: string; body: string }[] = [
  { name: "Grand dining", heading: "Cormorant Garamond", body: "Jost" },
  { name: "Modern bistro", heading: "DM Serif Display", body: "DM Sans" },
  { name: "Editorial", heading: "Playfair Display", body: "Lora" },
  { name: "Luxury lounge", heading: "Bodoni Moda", body: "Montserrat" },
  { name: "Street food", heading: "Bebas Neue", body: "Inter" },
  { name: "Pizza joint", heading: "Unbounded", body: "Outfit" },
  { name: "Coffee lab", heading: "Space Grotesk", body: "DM Sans" },
  { name: "Garden cafe", heading: "Fraunces", body: "Karla" },
  { name: "Beach shack", heading: "Pacifico", body: "Nunito Sans" },
  { name: "Patisserie", heading: "Great Vibes", body: "Raleway" },
  { name: "Retro diner", heading: "Righteous", body: "Work Sans" },
  { name: "Arabic friendly", heading: "Amiri", body: "Cairo" },
];
