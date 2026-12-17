import { defineConfig } from "@pandacss/dev";

/**
 * The `site.*` tokens are the restaurant theme. The values here are only
 * defaults: each site overrides the generated CSS variables
 * (--colors-site-primary and so on) on its root element at runtime, from its
 * JSON config (see app/templates/theme.ts). That is how owners and the AI
 * restyle a site without rebuilding CSS.
 */
export default defineConfig({
  presets: ["@pandacss/preset-base", "@pandacss/preset-panda"],
  preflight: true,
  include: ["./app/**/*.{ts,tsx}"],
  exclude: [],
  jsxFramework: "react",
  outdir: "styled-system",
  conditions: {
    extend: {
      // Motion level is set per site on its root element (data-motion).
      motionRich: "[data-motion=rich] &",
      motionOff: "[data-motion=none] &",
      scrolled: "[data-scrolled=true] &",
      current: "&[data-current=true]",
    },
  },
  globalCss: {
    html: { scrollBehavior: "smooth" },
    // Scroll reveal: only after hydration (data-reveal-ready), so content is
    // never hidden for visitors without JavaScript or for search engines.
    "[data-reveal-ready] [data-reveal]": {
      opacity: 0,
      transform: "translateY(28px)",
      transition: "opacity 0.8s cubic-bezier(.2,.7,.2,1), transform 0.8s cubic-bezier(.2,.7,.2,1)",
    },
    "[data-reveal-ready] [data-reveal][data-revealed]": { opacity: 1, transform: "none" },
    // Focus reveal (theme.reveal "focus"): content comes into focus, from blurred and slightly small to sharp.
    "[data-reveal-style=focus][data-reveal-ready] [data-reveal]": {
      opacity: 0,
      transform: "translateY(18px) scale(.965)",
      filter: "blur(14px)",
      transition: "opacity 0.9s cubic-bezier(.2,.7,.2,1), transform 0.9s cubic-bezier(.2,.7,.2,1), filter 0.9s cubic-bezier(.2,.7,.2,1)",
    },
    "[data-reveal-style=focus][data-reveal-ready] [data-reveal][data-revealed]": { opacity: 1, transform: "none", filter: "none" },
    "@media (prefers-reduced-motion: reduce)": {
      "*, *::before, *::after": {
        animationDuration: "0.01ms !important",
        animationIterationCount: "1 !important",
        transitionDuration: "0.01ms !important",
      },
      "[data-reveal-ready] [data-reveal], [data-reveal-style=focus][data-reveal-ready] [data-reveal]": { opacity: 1, transform: "none", filter: "none" },
    },
  },
  theme: {
    extend: {
      keyframes: {
        kenBurns: { from: { transform: "scale(1.08)" }, to: { transform: "scale(1)" } },
        float: { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        spin: { to: { transform: "rotate(360deg)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        riseIn: { from: { opacity: 0, transform: "translateY(40px)" }, to: { opacity: 1, transform: "none" } },
        pop: { "0%": { transform: "scale(1)" }, "40%": { transform: "scale(1.25)" }, "100%": { transform: "scale(1)" } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        sheetUp: { from: { transform: "translateY(100%)" }, to: { transform: "none" } },
        popIn: { from: { opacity: 0, transform: "translateY(16px) scale(.97)" }, to: { opacity: 1, transform: "none" } },
        slideFade: { "0%": { opacity: 0 }, "6%": { opacity: 1 }, "30%": { opacity: 1 }, "36%": { opacity: 0 }, "100%": { opacity: 0 } },
        kenBurnsLoop: { from: { transform: "scale(1)" }, to: { transform: "scale(1.12)" } },
        scrollCue: { "0%": { transform: "translateY(0)", opacity: 1 }, "70%": { transform: "translateY(10px)", opacity: 0 }, "100%": { transform: "translateY(0)", opacity: 0 } },
        drawerIn: { from: { transform: "translateX(100%)" }, to: { transform: "none" } },
        // Stage hero, cups menu, steps and crossing bands (Pour template).
        ping: { "75%, 100%": { transform: "scale(2.2)", opacity: 0 } },
        blobMorph: {
          "0%, 100%": { borderRadius: "46% 54% 58% 42% / 44% 46% 54% 56%", transform: "rotate(0deg)" },
          "33%": { borderRadius: "58% 42% 44% 56% / 52% 58% 42% 48%", transform: "rotate(8deg)" },
          "66%": { borderRadius: "40% 60% 52% 48% / 60% 40% 60% 40%", transform: "rotate(-6deg)" },
        },
        cupIn: {
          from: { opacity: 0, transform: "translateX(calc(var(--dir, 1) * 45%)) rotate(calc(var(--dir, 1) * 150deg)) scale(.35)", filter: "blur(6px)" },
          to: { opacity: 1, transform: "none", filter: "blur(0)" },
        },
        cupOut: {
          from: { opacity: 1, transform: "none", filter: "blur(0)" },
          to: { opacity: 0, transform: "translateX(calc(var(--dir, 1) * -45%)) rotate(calc(var(--dir, 1) * -150deg)) scale(.35)", filter: "blur(6px)" },
        },
        stickerIn: { from: { opacity: 0, transform: "scale(.2) rotate(-40deg)" }, to: { opacity: 1, transform: "none" } },
        bob: { "0%, 100%": { transform: "translateY(0) rotate(0deg)" }, "50%": { transform: "translateY(-12px) rotate(6deg)" } },
        maskUp: { from: { transform: "translateY(105%)" }, to: { transform: "none" } },
        draw: { to: { strokeDashoffset: "0" } },
        fillX: { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
        wave: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        wiggle: { "0%, 100%": { transform: "rotate(0deg)" }, "25%": { transform: "rotate(-8deg)" }, "75%": { transform: "rotate(8deg)" } },
        // Velvet: the cloche lifting off the cake, twinkles, swaying gift tags, a glint on the vitrine glass, a cake set down.
        velvetLift: { from: { transform: "translateY(-34%) rotate(-8deg)", opacity: 0 }, to: { transform: "none", opacity: 1 } },
        velvetTwinkle: { "0%, 100%": { opacity: 0.25, transform: "scale(.55) rotate(0deg)" }, "50%": { opacity: 1, transform: "scale(1) rotate(45deg)" } },
        velvetSwing: { "0%, 100%": { transform: "rotate(-2.4deg)" }, "50%": { transform: "rotate(2.4deg)" } },
        velvetGlint: { from: { transform: "translateX(-120%)" }, to: { transform: "translateX(260%)" } },
        velvetPlate: { from: { opacity: 0, transform: "rotate(-28deg) scale(1.12)" }, to: { opacity: 1, transform: "none" } },
        // Umami: a noren panel or paper slip swaying, steam rising. Smoke: smoke drifting up, the pit thermometer needle, a flickering neon sign.
        inkSway: { "0%, 100%": { transform: "rotate(0deg)" }, "30%": { transform: "rotate(1.6deg)" }, "70%": { transform: "rotate(-1.6deg)" } },
        inkSteam: { "0%": { opacity: 0, transform: "translateY(14px)" }, "40%": { opacity: 0.9 }, "100%": { opacity: 0, transform: "translateY(-18px)" } },
        smokeRise: { "0%": { opacity: 0, transform: "translate(0, 0) scale(.6)" }, "25%": { opacity: 1 }, "100%": { opacity: 0, transform: "translate(6vw, -90vh) scale(1.5)" } },
        needleUp: { from: { rotate: "-115deg" }, to: { rotate: "64deg" } },
        neonFlicker: { "0%, 18%, 22%, 25%, 53%, 57%, 100%": { opacity: 1 }, "20%, 24%, 55%": { opacity: 0.55 } },
      },
      semanticTokens: {
        colors: {
          /** Sahl brand, used by the builder and gallery (same values as sahlhub.com). Never used inside restaurant sites. */
          sahl: {
            brand: { value: "#00ba6a" },
            hover: { value: "#00a85f" },
            ink: { value: "#057a47" },
            soft: { value: "#e2f6eb" },
            bg: { value: "#f7f9f8" },
            sunken: { value: "#eef3f0" },
            fg: { value: "#101914" },
            muted: { value: "#4b5850" },
            line: { value: "#dde5e0" },
            lineStrong: { value: "#c9d4ce" },
          },
          site: {
            primary: { value: "#7f1d1d" },
            onPrimary: { value: "#fff7ed" },
            accent: { value: "#c8a24a" },
            bg: { value: "#fffaf3" },
            surface: { value: "#ffffff" },
            text: { value: "#1c1917" },
            muted: { value: "#57534e" },
            border: { value: "#e7e0d6" },
          },
          veg: { value: "#15803d" },
          nonVeg: { value: "#b91c1c" },
          egg: { value: "#ca8a04" },
        },
        fonts: {
          siteHeading: { value: "Georgia, serif" },
          siteBody: { value: "system-ui, sans-serif" },
        },
        radii: {
          site: { value: "6px" },
        },
      },
    },
  },
});
