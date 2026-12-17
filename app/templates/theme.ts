import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { darkPalette, lightPalette } from "~/lib/site/palettes";
import type { Palette, Theme } from "~/lib/site/schema";

/**
 * Turns a site theme into CSS variables on the site's root element. The
 * colour, font and radius variables override the ones Panda generates for
 * the `site.*` tokens (see panda.config.ts); the heading variables are read
 * by `headingStyle` in ui.ts. Every section, dialog and drawer inside the
 * root picks them up, so a theme change never needs a CSS rebuild.
 *
 * Colours live in a small stylesheet (themeColorCss) rather than inline, so
 * a site with both light and dark colours can follow the guest's system
 * setting from the first paint, with no flash, and switch on demand.
 */
export function themeToCssVars(theme: Theme): CSSProperties {
  return {
    "--fonts-site-heading": theme.fontHeading,
    "--fonts-site-body": theme.fontBody,
    "--radii-site": theme.radius,
    "--fonts-site-accent": theme.fontAccent ?? theme.fontHeading,
    // Buttons and chips go fully round on the softest radius.
    "--site-pill": theme.radius === "24px" ? "999px" : theme.radius,
    "--site-heading-weight": theme.headingWeight,
    "--site-heading-transform": theme.headingTransform,
    "--site-heading-tracking": theme.headingTracking,
  } as CSSProperties;
}

export const SITE_ROOT = "[data-site-root]";

function vars(p: Palette, scheme: "light" | "dark") {
  return [
    `--colors-site-primary:${p.primary}`,
    `--colors-site-on-primary:${p.onPrimary}`,
    `--colors-site-accent:${p.accent}`,
    `--colors-site-bg:${p.bg}`,
    `--colors-site-surface:${p.surface}`,
    `--colors-site-text:${p.text}`,
    `--colors-site-muted:${p.muted}`,
    `--colors-site-border:${p.border}`,
    `color-scheme:${scheme}`,
  ].join(";");
}

/**
 * Colour rules for the site root. Light or dark alone: one set. Both: the
 * guest's system setting decides, unless they (or the builder preview)
 * picked one, which sets data-scheme on the root.
 */
export function themeColorCss(theme: Theme): string {
  const light = vars(lightPalette(theme), "light");
  const dark = vars(darkPalette(theme), "dark");
  const appearance = theme.appearance ?? "light";
  if (appearance === "light") return `${SITE_ROOT}{${light}}`;
  if (appearance === "dark") return `${SITE_ROOT}{${dark}}`;
  return `${SITE_ROOT}{${light}}@media (prefers-color-scheme: dark){${SITE_ROOT}:not([data-scheme=light]){${dark}}}${SITE_ROOT}[data-scheme=dark]{${dark}}`;
}

/** The guest's own choice on a site with both colour sets (null: follow the system). */
export const useSchemeChoice = create<{ choice: "light" | "dark" | null; setChoice: (c: "light" | "dark" | null) => void }>()((set) => ({
  choice: null,
  setChoice: (choice) => {
    try {
      if (choice) localStorage.setItem("sahl-site-scheme", choice);
      else localStorage.removeItem("sahl-site-scheme");
    } catch {
      // Private mode: the choice lasts for this visit only.
    }
    set({ choice });
  },
}));

/** The colour set showing right now on a site with both: the guest's choice, else their system setting. */
export function useActiveScheme(): "light" | "dark" {
  const choice = useSchemeChoice((s) => s.choice);
  const [system, setSystem] = useState<"light" | "dark">("light");
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystem(mq.matches ? "dark" : "light");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return choice ?? system;
}
