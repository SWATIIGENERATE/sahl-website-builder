import { css, cx } from "styled-system/css";
import { eyebrow as eyebrowClass } from "./ui";

/**
 * A small flourish under headings: two hairlines, a diamond and two dots.
 * Shown only when the theme turns ornaments on (decor: "ornament").
 */
export function Ornament({ className, always = false }: { className?: string; always?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 132 14"
      width="132"
      height="14"
      className={cx(always ? undefined : css({ display: "none", "[data-decor=ornament] &": { display: "block" } }), css({ color: "site.accent", flexShrink: 0 }), className)}
    >
      <path d="M0 7h48M84 7h48" stroke="currentColor" strokeWidth="1" />
      <circle cx="55" cy="7" r="1.6" fill="currentColor" />
      <circle cx="77" cy="7" r="1.6" fill="currentColor" />
      <path d="M66 1.5 71.5 7 66 12.5 60.5 7Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M66 4.6 68.4 7 66 9.4 63.6 7Z" fill="currentColor" />
    </svg>
  );
}

/** Centred section title: script line, heading, ornament. Used by the showcase layouts. */
export function CenteredHeading({ eyebrow, heading, light = false, className }: { eyebrow?: string; heading: string; light?: boolean; className?: string }) {
  return (
    <div data-reveal className={cx(css({ display: "flex", flexDir: "column", alignItems: "center", textAlign: "center", mb: { base: "10", md: "14" } }), className)}>
      {eyebrow && <p className={cx(eyebrowClass, light ? css({ color: "site.accent!" }) : undefined)}>{eyebrow}</p>}
      {heading && <h2 className={css({ fontFamily: "siteHeading", fontWeight: "var(--site-heading-weight)", textTransform: "var(--site-heading-transform)" as "none", letterSpacing: "var(--site-heading-tracking)", lineHeight: "1.08", textWrap: "balance", fontSize: "clamp(2.1rem, 4.5vw, 3.6rem)", maxW: "20ch" })}>{heading}</h2>}
      <Ornament always className={css({ mt: "5" })} />
    </div>
  );
}
