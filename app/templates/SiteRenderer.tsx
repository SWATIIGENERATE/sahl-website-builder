import { useEffect, useRef, type ReactNode } from "react";
import { css } from "styled-system/css";
import { MobileCartBar } from "~/features/cart/CartDrawer";
import { useCart } from "~/features/cart/store";
import type { Section } from "~/lib/site/schema";
import type { PageId } from "~/lib/site/pages";
import { FULL_MENU_HASH, PREVIEW_PAGE_PREFIX, RESERVE_HASH, SiteProvider, type SiteData } from "./context";
import { SiteOverlays, useOverlay } from "./Overlays";
import { PageContent } from "./Pages";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Cta } from "./sections/Cta";
import { Footer } from "./sections/Footer";
import { Gallery } from "./sections/Gallery";
import { Header } from "./sections/Header";
import { Hero } from "./sections/Hero";
import { Highlights } from "./sections/Highlights";
import { Marquee } from "./sections/Marquee";
import { Menu } from "./sections/Menu";
import { Offers } from "./sections/Offers";
import { Testimonials } from "./sections/Testimonials";
import { VersoFrame } from "./sections/Verso";
import { familyOf, googleFontsHref } from "~/lib/site/fonts";
import { themeColorCss, themeToCssVars, useSchemeChoice } from "./theme";

function renderSection(section: Section): ReactNode {
  switch (section.type) {
    case "hero":
      return <Hero section={section} />;
    case "highlights":
      return <Highlights section={section} />;
    case "marquee":
      return <Marquee section={section} />;
    case "offers":
      return <Offers section={section} />;
    case "menu":
      return <Menu section={section} />;
    case "about":
      return <About section={section} />;
    case "gallery":
      return <Gallery section={section} />;
    case "testimonials":
      return <Testimonials section={section} />;
    case "cta":
      return <Cta section={section} />;
    case "contact":
      return <Contact section={section} />;
  }
}

/**
 * Fades elements marked `data-reveal` in as they scroll into view. Content
 * is only hidden after hydration (data-reveal-ready), so it is always
 * visible without JavaScript and to search engines.
 */
function useScrollReveal(root: React.RefObject<HTMLElement | null>, enabled: boolean, key: unknown) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!enabled) {
      el.removeAttribute("data-reveal-ready");
      return;
    }
    const targets = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])"));
    // Anything already on screen is shown straight away, so there is no flash.
    for (const t of targets) {
      const r = t.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) t.setAttribute("data-revealed", "");
    }
    el.setAttribute("data-reveal-ready", "");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-revealed", "");
            observer.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    targets.forEach((t) => {
      t.setAttribute("data-reveal-watched", "");
      if (!t.hasAttribute("data-revealed")) observer.observe(t);
    });
    // Content that appears later (the menu overlay, search results) is watched too.
    const mutations = new MutationObserver(() => {
      el.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed]):not([data-reveal-watched])").forEach((t) => {
        t.setAttribute("data-reveal-watched", "");
        observer.observe(t);
      });
    });
    mutations.observe(el, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [root, enabled, key]);
}

/**
 * Renders a restaurant site from its JSON config: the home page (`page`
 * "home"), any other page (`page` "about", "menu", ...), or custom content
 * (`children`, used by checkout and order pages).
 *
 * `cartBar` is off on checkout and order pages, where the cart is already on
 * screen or done. `onPageLink` is set by the builder preview, which shows
 * every page inside one frame.
 */
export function SiteRenderer({
  data,
  page,
  children,
  cartBar = true,
  onPageLink,
}: {
  data: Omit<SiteData, "portalRef" | "page">;
  page?: PageId;
  children?: ReactNode;
  cartBar?: boolean;
  onPageLink?: (page: PageId) => void;

}) {
  const portalRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const { theme } = data.site;
  // Verso (split screen): header and content sit in the right half beside a fixed photo half.
  const Frame = data.site.layout.nav === "duo" ? VersoFrame : PlainFrame;
  const choice = useSchemeChoice((s) => s.choice);
  const setChoice = useSchemeChoice((s) => s.setChoice);
  useEffect(() => {
    // The builder preview sets the choice itself.
    if (useSchemeChoice.getState().choice) return;
    try {
      const saved = localStorage.getItem("sahl-site-scheme");
      if (saved === "light" || saved === "dark") setChoice(saved);
    } catch {
      // ignore
    }
  }, [setChoice]);

  useEffect(() => {
    void useCart.persist.rehydrate();
  }, []);

  useScrollReveal(rootRef, theme.motion !== "none", `${page}:${JSON.stringify(data.site)}`);

  // Links that open overlays (one page mode) or switch pages in the builder preview.
  const setOverlay = useOverlay((s) => s.setOpen);
  useEffect(() => setOverlay(null), [page, setOverlay]);
  useEffect(() => {
    const fromHash = () => {
      if (window.location.hash === FULL_MENU_HASH) setOverlay("menu");
      if (window.location.hash === RESERVE_HASH) setOverlay("reserve");
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [setOverlay]);
  function onClickCapture(e: React.MouseEvent) {
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href");
    if (!href) return;
    if (href === FULL_MENU_HASH || href === RESERVE_HASH) {
      e.preventDefault();
      setOverlay(href === FULL_MENU_HASH ? "menu" : "reserve");
    } else if (href.startsWith(PREVIEW_PAGE_PREFIX)) {
      e.preventDefault();
      onPageLink?.(href.slice(PREVIEW_PAGE_PREFIX.length) as PageId);
    }
  }

  return (
    <SiteProvider value={{ ...data, page, portalRef }}>
      <div
        ref={rootRef}
        onClickCapture={onClickCapture}
        data-motion={theme.motion}
        data-reveal-style={theme.reveal === "focus" ? "focus" : undefined}
        data-site-root=""
        data-nav={data.site.layout.nav}
        data-accent={theme.fontAccent ? "" : undefined}
        data-decor={theme.decor === "ornament" ? "ornament" : undefined}
        data-scheme={theme.appearance === "both" ? (choice ?? undefined) : undefined}
        style={themeToCssVars(theme)}
        className={css({
          bg: "site.bg",
          color: "site.text",
          fontFamily: "siteBody",
          minH: "100vh",
          fontSmoothing: "antialiased",
          // Tilted bands and marquees must never make the page scroll sideways.
          overflowX: "clip",
          "& ::selection": { bg: "site.primary", color: "site.onPrimary" },
          // The centred header is taller on desktop (name row and link row).
          "&[data-nav=centered]": { lg: { "--menu-sticky-top": "7.75rem" } },
          "&[data-nav=pill]": { "--menu-sticky-top": "4.5rem", md: { "--menu-sticky-top": "5.25rem" } },
        })}
      >
        <style dangerouslySetInnerHTML={{ __html: themeColorCss(theme) }} />
        {children ??
          (page && page !== "home" ? (
            <>
              <Frame>
              <Header solid />
              <main className={css({ "& > section:first-of-type, & > div + section": { pt: { base: "6", md: "8" } } })}>
                <PageContent page={page} />
              </main>
              </Frame>
              <Footer />
            </>
          ) : (
            <>
              <Frame>
              <Header />
              <main>
                {data.site.sections
                  .filter((s) => s.visible)
                  .map((s) => (
                    <div key={s.id} data-section={s.id}>
                      {renderSection(s)}
                    </div>
                  ))}
              </main>
              </Frame>
              <Footer />
            </>
          ))}
        <SiteOverlays />
        <SiteFonts families={[familyOf(theme.fontHeading), familyOf(theme.fontBody), ...(theme.fontAccent ? [familyOf(theme.fontAccent)] : [])]} />
        {cartBar && <MobileCartBar />}
        <div ref={portalRef} />
      </div>
    </SiteProvider>
  );
}

function PlainFrame({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Loads only the fonts this site uses. React hoists the stylesheet into <head>. */
export function SiteFonts({ families }: { families: string[] }) {
  const href = googleFontsHref(families);
  return href ? <link rel="stylesheet" href={href} precedence="default" /> : null;
}
