import { css, cva } from "styled-system/css";

/** Heading look from the theme: font, weight, case and letter spacing. */
export const headingStyle = css.raw({
  fontFamily: "siteHeading",
  fontWeight: "var(--site-heading-weight)",
  textTransform: "var(--site-heading-transform)" as "none",
  letterSpacing: "var(--site-heading-tracking)",
  lineHeight: "1.05",
  textWrap: "balance",
});

export const siteButton = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "2",
    fontWeight: "600",
    letterSpacing: "0.01em",
    rounded: "var(--site-pill)",
    px: "7",
    py: "3.5",
    lineHeight: "1",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "transform 0.25s cubic-bezier(.2,.7,.2,1), box-shadow 0.25s, background 0.25s, color 0.25s",
    _hover: { transform: "translateY(-2px)" },
    _active: { transform: "translateY(0) scale(0.98)" },
    _disabled: { opacity: 0.5, cursor: "not-allowed", transform: "none" },
    _focusVisible: { outline: "2px solid", outlineColor: "site.accent", outlineOffset: "3px" },
  },
  variants: {
    tone: {
      primary: {
        bg: "site.primary",
        color: "site.onPrimary",
        _hover: { boxShadow: "0 12px 28px -12px var(--colors-site-primary)" },
      },
      outline: {
        boxShadow: "inset 0 0 0 1.5px currentColor",
        color: "site.text",
        bg: "transparent",
      },
      ghost: { color: "site.text", bg: "transparent", px: "2", _hover: { transform: "none", opacity: 0.7 } },
      /** For use on a primary-coloured background. */
      inverse: { bg: "site.onPrimary", color: "site.primary" },
      /** White outline, for use over photos. */
      light: { boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.8)", color: "white", bg: "transparent", _hover: { bg: "white", color: "black" } },
      accent: { bg: "site.accent", color: "site.text" },
    },
    size: {
      lg: { fontSize: "md", px: "8", py: "4" },
      md: { fontSize: "sm" },
      sm: { fontSize: "sm", px: "4", py: "2.5" },
    },
  },
  defaultVariants: { tone: "primary", size: "md" },
});

export const sectionWrap = css({ py: { base: "16", md: "28" }, px: { base: "5", md: "8" } });

export const sectionInner = css({ maxW: "7xl", mx: "auto" });

export const eyebrowStyle = css.raw({
  display: "inline-block",
  fontSize: "xs",
  fontWeight: "600",
  letterSpacing: "0.22em",
  textTransform: "uppercase",
  color: "site.accent",
  mb: "4",
  // With a handwritten accent font, these lines become a flowing script.
  "[data-accent] &": {
    fontFamily: "var(--fonts-site-accent)",
    textTransform: "none",
    letterSpacing: "0",
    fontSize: "clamp(1.45rem, 2.2vw, 1.9rem)",
    fontWeight: "400",
    lineHeight: "1.15",
    color: "site.primary",
    mb: "2",
  },
});
export const eyebrow = css(eyebrowStyle);

// The same flourish as <Ornament>, as a mask so it takes the accent colour.

export const sectionHeading = css(headingStyle, {
  fontSize: "clamp(2.1rem, 4.5vw, 3.75rem)",
  color: "site.text",
  mb: { base: "8", md: "12" },
  // Templates with ornaments centre their section titles over a small flourish.
  "[data-decor=ornament] &": {
    textAlign: "center",
    _after: { content: '""', display: "block", w: "132px", h: "14px", mx: "auto", mt: "5", bg: "site.accent", maskImage: 'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20132%2014%22%3E%3Cpath%20d%3D%22M0%207h48M84%207h48%22%20stroke%3D%22%23000%22%20stroke-width%3D%221%22%2F%3E%3Ccircle%20cx%3D%2255%22%20cy%3D%227%22%20r%3D%221.6%22%2F%3E%3Ccircle%20cx%3D%2277%22%20cy%3D%227%22%20r%3D%221.6%22%2F%3E%3Cpath%20d%3D%22M66%201.5%2071.5%207%2066%2012.5%2060.5%207Z%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.2%22%2F%3E%3Cpath%20d%3D%22M66%204.6%2068.4%207%2066%209.4%2063.6%207Z%22%2F%3E%3C%2Fsvg%3E")', maskRepeat: "no-repeat", maskSize: "contain" },
  },
});

export const cardStyle = css.raw({
  bg: "site.surface",
  borderWidth: "1px",
  borderColor: "site.border",
  rounded: "site",
  p: "6",
});

export const card = css(cardStyle);

/** Image that fills its box. */
export const coverImage = css({ w: "full", h: "full", objectFit: "cover", display: "block" });

/** Form controls on restaurant sites (checkout, booking). */
export const formLabel = css({ display: "block", fontWeight: "600", mb: "2", fontSize: "sm" });
export const formInput = css({
  w: "full",
  h: "12",
  px: "4",
  rounded: "min(var(--radii-site), 14px)",
  bg: "site.bg",
  color: "site.text",
  boxShadow: "inset 0 0 0 1px var(--colors-site-border)",
  transition: "box-shadow .2s",
  _placeholder: { color: "site.muted", opacity: 0.8 },
  _focusVisible: { outline: "none", boxShadow: "inset 0 0 0 2px var(--colors-site-primary)" },
});
/** Native select with a chevron that sits clear of the edge. */
export const formSelect = css({
  appearance: "none",
  pr: "11",
  cursor: "pointer",
  bgImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23888' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
  bgRepeat: "no-repeat",
  bgPosition: "right 14px center",
});
export const panelCard = css({ bg: "site.surface", rounded: "min(var(--radii-site), 20px)", boxShadow: "0 0 0 1px var(--colors-site-border)", p: { base: "5", md: "7" } });
