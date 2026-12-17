import type { CSSProperties } from "react";

/**
 * Hand-drawn stickers for the playful layouts (stage hero, steps). Each one
 * is an outline shape with a thick white die-cut edge, so it reads like a
 * sticker on any background. Hearts and swirls take the brand colour; the
 * rest keep their own bright sticker colours.
 */
export type StickerKind = "sparkle" | "heart" | "bolt" | "smile" | "bean" | "cup" | "swirl" | "drop";

const ink = "#17121c";

const shapes: Record<StickerKind, { d: string; fill: string; extra?: string }> = {
  sparkle: { d: "M50 6c4 24 14 34 40 40-26 6-36 16-40 42-4-26-14-36-40-42 26-6 36-16 40-40Z", fill: "#d4ff3f" },
  heart: {
    d: "M50 86S12 62 12 36c0-14 10-24 22-24 8 0 13 4 16 10 3-6 8-10 16-10 12 0 22 10 22 24 0 26-38 50-38 50Z",
    fill: "var(--colors-site-primary)",
  },
  bolt: { d: "M58 6 18 56h26l-8 38 42-54H52l6-34Z", fill: "#ffd84d" },
  smile: { d: "M50 8a42 42 0 1 1 0 84 42 42 0 0 1 0-84Z", fill: "#d4ff3f", extra: "M34 40v6M66 40v6M30 58c10 14 30 14 40 0" },
  bean: { d: "M50 8c22 0 36 18 36 42S72 92 50 92 14 74 14 50 28 8 50 8Z", fill: "#8a5a3c", extra: "M50 14c-10 14 10 22 0 36s10 22 0 36" },
  cup: { d: "M26 30h48l-6 58H32l-6-58Z", fill: "var(--colors-site-surface)", extra: "M22 30h56M30 30l4-14h32l4 14M58 16l6-12M36 54h28" },
  swirl: { d: "M20 70c0-30 20-50 40-50s26 22 10 30-24-6-14-14", fill: "none" },
  drop: { d: "M50 6C66 30 82 46 82 64a32 32 0 0 1-64 0C18 46 34 30 50 6Z", fill: "#5ec8ff", extra: "M36 66c0 8 6 14 14 14" },
};

export function Sticker({ kind, size = 64, className, style }: { kind: StickerKind; size?: number; className?: string; style?: CSSProperties }) {
  const s = shapes[kind];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden className={className} style={style} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Die-cut edge */}
      <path d={s.d} stroke="#fff" strokeWidth={s.fill === "none" ? 20 : 16} fill={s.fill === "none" ? "none" : "#fff"} />
      {s.extra && <path d={s.extra} stroke="#fff" strokeWidth="14" />}
      {s.fill === "none" ? <path d={s.d} stroke="var(--colors-site-primary)" strokeWidth="9" /> : <path d={s.d} fill={s.fill} stroke={ink} strokeWidth="5" />}
      {s.extra && <path d={s.extra} stroke={ink} strokeWidth="5" />}
    </svg>
  );
}
