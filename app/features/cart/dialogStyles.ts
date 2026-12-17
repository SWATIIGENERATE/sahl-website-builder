import { css } from "styled-system/css";

export const dialogBackdrop = css({
  position: "fixed",
  inset: "0",
  bg: "rgba(10,10,10,.55)",
  backdropFilter: "blur(2px)",
  zIndex: "40",
  "&[data-state=open]": { animation: "fadeIn .25s ease-out" },
});

/** Bottom sheet on phones, centred card from tablet up. */
export const dialogPositioner = css({
  position: "fixed",
  inset: "0",
  zIndex: "50",
  display: "flex",
  alignItems: { base: "flex-end", md: "center" },
  justifyContent: "center",
  p: { base: "0", md: "6" },
});

export const dialogContent = css({
  position: "relative",
  bg: "site.surface",
  color: "site.text",
  fontFamily: "siteBody",
  w: "full",
  maxW: { md: "lg" },
  maxH: { base: "92dvh", md: "88dvh" },
  display: "flex",
  flexDir: "column",
  overflow: "hidden",
  roundedTop: "min(var(--radii-site), 20px)",
  roundedBottom: { base: "0", md: "min(var(--radii-site), 20px)" },
  boxShadow: "0 30px 80px -20px rgba(0,0,0,.5)",
  "&[data-state=open]": { animation: { base: "sheetUp .35s cubic-bezier(.2,.8,.2,1)", md: "popIn .3s cubic-bezier(.2,.8,.2,1)" } },
});

export const drawerPositioner = css({
  position: "fixed",
  insetBlock: "0",
  insetInlineEnd: "0",
  zIndex: "50",
  display: "flex",
  w: "full",
  maxW: { base: "full", sm: "md" },
});

export const drawerContent = css({
  bg: "site.surface",
  color: "site.text",
  fontFamily: "siteBody",
  w: "full",
  h: "full",
  display: "flex",
  flexDir: "column",
  boxShadow: "-20px 0 60px -20px rgba(0,0,0,.4)",
  "&[data-state=open]": { animation: "drawerIn .35s cubic-bezier(.2,.8,.2,1)" },
});

/** Round icon button for close and similar actions. */
export const iconButton = css({
  display: "grid",
  placeItems: "center",
  w: "10",
  h: "10",
  rounded: "full",
  cursor: "pointer",
  color: "site.text",
  bg: "site.surface",
  transition: "background .2s, transform .2s",
  _hover: { bg: "color-mix(in srgb, var(--colors-site-text) 8%, var(--colors-site-surface))" },
  _focusVisible: { outline: "2px solid", outlineColor: "site.accent", outlineOffset: "2px" },
});
