import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { css, cx } from "styled-system/css";
import { create } from "zustand";
import { FoodTypeMark } from "~/components/FoodTypeMark";
import { CartButton } from "~/features/cart/CartDrawer";
import { ItemDialog } from "~/features/cart/ItemDialog";
import { useCart, useStoreCart } from "~/features/cart/store";
import { formatPrice } from "~/lib/sahl/pricing";
import type { SahlAddOnGroup, SahlCategory, SahlItem } from "~/lib/sahl/types";
import { resized } from "~/lib/site/images";
import { canReserve, sectionFor } from "~/lib/site/pages";
import type { SectionOf, SectionType } from "~/lib/site/schema";
import { BrandMark } from "../Brand";
import { useNavigation, useOrdering, useSite, useSiteLinks } from "../context";
import { usePrefersReducedMotion } from "../motion";
import { ReservationForm } from "../Reservation";
import { SchemeToggle } from "../SchemeToggle";
import { SocialLinks } from "../Social";
import { ArrowLeftIcon, CheckIcon, CloseIcon, MenuLinesIcon, MinusIcon, PlusIcon, SearchIcon, SlidersIcon, TrashIcon } from "../icons";
import { coverImage, headingStyle, siteButton } from "../ui";

/**
 * Verso: the split-screen template.
 *
 * On large screens the page is two halves. The left half is a fixed photo
 * panel (the "stage"); the right half scrolls. Every Verso section and every
 * menu category marks itself with `data-stage-*` attributes, and the stage
 * cross-fades to the photo of whatever is in the middle of the screen, with
 * its number and title as a caption. Hovering a dish or a gallery photo shows
 * it on the stage. The brand, the numbered navigation and a rail of section
 * numbers live on the photo; the right half has a slim bar with booking, the
 * light/dark switch and the cart.
 *
 * Below 1024px the halves stack: the stage is hidden and each section shows
 * its own photo inline. Outside the split frame (another header style) the
 * sections show their photos at every width, in one centred column.
 *
 * All of this is layout `nav: "duo"` plus the `folio` section variants.
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** True inside the split frame, where the stage shows the photos on large screens. */
const FrameContext = createContext(false);
export const useInFrame = () => useContext(FrameContext);

type StageNow = { num: string; title: string };
const StageNowContext = createContext<StageNow>({ num: "", title: "" });

/** The full-screen numbered index, opened from the photo half or the bar. */
const useIndexSheet = create<{ open: boolean; setOpen: (open: boolean) => void }>((set) => ({ open: false, setOpen: (open) => set({ open }) }));

/** A dish or photo being hovered, shown on the stage instead of the section's photo. */
const useStagePeek = create<{ src: string | null; set: (src: string | null) => void }>((set) => ({ src: null, set: (src) => set({ src }) }));

/** Attributes that tell the stage what to show while this element is on screen. */
function stage(o: { src?: string; num: string; title: string; kicker?: string; root?: boolean; slides?: string[] }) {
  return {
    "data-stage": o.src ?? "",
    "data-stage-num": o.num,
    "data-stage-title": o.title,
    "data-stage-kicker": o.kicker ?? "",
    "data-stage-root": o.root ? "" : undefined,
    "data-stage-slides": o.slides?.filter(Boolean).join("|") || undefined,
  } as Record<string, string | undefined>;
}

/** Short names for the stage caption and the rail. */
const stageLabel: Partial<Record<SectionType, string>> = {
  highlights: "At a glance",
  menu: "The menu",
  about: "Our story",
  offers: "Offers",
  gallery: "Gallery",
  testimonials: "Reviews",
  cta: "Reservations",
  contact: "Visit",
};

/** The section's number, counted over the visible sections after the hero. */
function useFolioNum(type: SectionType): string {
  const { site } = useSite();
  const list = site.sections.filter((s) => s.visible && s.type !== "hero" && s.type !== "marquee");
  const i = list.findIndex((s) => s.type === type);
  return pad(i >= 0 ? i + 1 : 1);
}

/** Calm: no movement for reduced motion or a site with motion off. */
const calm = { _motionOff: { transition: "none!", animation: "none!" }, _motionReduce: { transition: "none!", animation: "none!" } } as const;

type Tracked = { src: string; num: string; title: string; kicker: string; slides: string[]; root: number };

/**
 * Watches the elements marked with `data-stage-num` inside `rootRef` and
 * returns the one at the middle of the screen. Works for window scrolling
 * and for scrolling panels (the menu overlay), so it listens in capture.
 */
function useStageTracker(rootRef: RefObject<HTMLElement | null>, fallback: string) {
  const [now, setNow] = useState<Tracked>({ src: fallback, num: "", title: "", kicker: "", slides: [], root: -1 });
  const [roots, setRoots] = useState<{ num: string; title: string }[]>([]);
  const rootEls = useRef<HTMLElement[]>([]);
  useEffect(() => {
    let raf = 0;
    const pick = () => {
      raf = 0;
      const root = rootRef.current;
      if (!root) return;
      const els = Array.from(root.querySelectorAll<HTMLElement>("[data-stage-num]")).filter((el) => el.getClientRects().length > 0);
      const rootList = els.filter((el) => el.hasAttribute("data-stage-root"));
      rootEls.current = rootList;
      const key = rootList.map((el) => `${el.dataset.stageNum}:${el.dataset.stageTitle}`).join("|");
      setRoots((prev) => (prev.map((r) => `${r.num}:${r.title}`).join("|") === key ? prev : rootList.map((el) => ({ num: el.dataset.stageNum ?? "", title: el.dataset.stageTitle ?? "" }))));
      if (!els.length) return;
      const line = window.innerHeight * 0.45;
      let current: HTMLElement | null = null;
      let src = "";
      for (const el of els) {
        if (el.getBoundingClientRect().top > line) break;
        current = el;
        if (el.dataset.stage) src = el.dataset.stage;
      }
      if (!current) {
        current = els[0];
        src = els.find((el) => el.dataset.stage)?.dataset.stage ?? "";
      }
      const next: Tracked = {
        src: src || fallback,
        num: current.dataset.stageNum ?? "",
        title: current.dataset.stageTitle ?? "",
        kicker: current.dataset.stageKicker ?? "",
        slides: current.dataset.stageSlides?.split("|").filter(Boolean) ?? [],
        root: rootList.findIndex((r) => r === current || r.contains(current)),
      };
      setNow((prev) =>
        prev.src === next.src && prev.num === next.num && prev.title === next.title && prev.kicker === next.kicker && prev.root === next.root && prev.slides.join() === next.slides.join() ? prev : next,
      );
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    pick();
    document.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    const mo = new MutationObserver(schedule);
    if (rootRef.current) mo.observe(rootRef.current, { childList: true, subtree: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      mo.disconnect();
    };
  }, [rootRef, fallback]);
  const goTo = (i: number, smooth: boolean) => rootEls.current[i]?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  return { now, roots, goTo };
}

/** Photos that cross-fade, with a caption. Hero slides take turns while the hero is in view. */
function Stage({ tracked, roots, onRail, top }: { tracked: Tracked; roots?: { num: string; title: string }[]; onRail?: (i: number) => void; top?: ReactNode }) {
  const { site } = useSite();
  const reduced = usePrefersReducedMotion();
  const moving = site.theme.motion !== "none" && !reduced;
  const peek = useStagePeek((s) => s.src);
  const [slide, setSlide] = useState(0);
  const deck = tracked.slides.length ? [tracked.src, ...tracked.slides] : [];
  useEffect(() => {
    setSlide(0);
    if (!moving || deck.length < 2) return;
    const t = setInterval(() => setSlide((i) => i + 1), 5200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moving, deck.join("|")]);
  const shown = peek ?? (deck.length ? deck[slide % deck.length] : tracked.src);
  const [seen, setSeen] = useState<string[]>(shown ? [shown] : []);
  useEffect(() => {
    if (shown) setSeen((prev) => (prev.includes(shown) ? prev : [...prev, shown].slice(-10)));
  }, [shown]);

  return (
    <div className={css({ position: "relative", w: "full", h: "full", overflow: "hidden", bg: "#141110", color: "white" })}>
      {seen.map((src) => (
        <img
          key={src}
          src={resized(src, 1600)}
          alt=""
          data-on={src === shown}
          className={cx(
            coverImage,
            css({
              position: "absolute",
              inset: "0",
              opacity: 0,
              transform: "scale(1.07)",
              transition: "opacity 1.1s cubic-bezier(.4,0,.2,1), transform 7s cubic-bezier(.2,.7,.2,1)",
              "&[data-on=true]": { opacity: 1, transform: "scale(1)" },
              ...calm,
            }),
          )}
        />
      ))}
      <div aria-hidden className={css({ position: "absolute", inset: "0", bgGradient: "to-b", gradientFrom: "rgba(0,0,0,.5)", gradientVia: "rgba(0,0,0,0) 30%", gradientTo: "rgba(0,0,0,.72)" })} />
      {top && <div className={css({ position: "absolute", top: "0", left: "0", right: "0", zIndex: "1" })}>{top}</div>}
      <div className={css({ position: "absolute", left: "0", right: "0", bottom: "0", p: { lg: "10", xl: "14" }, pr: { lg: "24" }, textShadow: "0 2px 24px rgba(0,0,0,.35)" })}>
        <div key={`${tracked.num}|${tracked.title}`} className={css({ animation: "riseIn .8s cubic-bezier(.2,.7,.2,1)", ...calm })}>
          {tracked.kicker && tracked.kicker.toLowerCase() !== tracked.title.toLowerCase() && <p className={css({ fontSize: "xs", fontWeight: "600", letterSpacing: "0.28em", textTransform: "uppercase", opacity: 0.8, mb: "3" })}>{tracked.kicker}</p>}
          <div className={css({ display: "flex", alignItems: "baseline", gap: "5" })}>
            {tracked.num && <span className={css(headingStyle, { fontStyle: "italic", fontSize: "clamp(3.5rem, 6.5vw, 7rem)", lineHeight: "0.8", letterSpacing: "-0.02em" })}>{tracked.num}</span>}
            {tracked.title && <span className={css(headingStyle, { fontSize: "clamp(1.6rem, 2.6vw, 2.75rem)", lineHeight: "1.05", minW: "0" })}>{tracked.title}</span>}
          </div>
        </div>
      </div>
      {roots && roots.length > 1 && (
        <nav aria-label="Sections" className={css({ position: "absolute", right: { lg: "6", xl: "8" }, top: "50%", transform: "translateY(-50%)", zIndex: "1" })}>
          <ul className={css({ display: "flex", flexDir: "column", gap: "1" })}>
            {roots.map((r, i) => (
              <li key={`${r.num}${r.title}`}>
                <button
                  type="button"
                  onClick={() => onRail?.(i)}
                  data-current={i === tracked.root}
                  aria-label={`${r.num} ${r.title}`}
                  aria-current={i === tracked.root ? "true" : undefined}
                  className={css({
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: "3",
                    py: "1.5",
                    cursor: "pointer",
                    fontSize: "xs",
                    fontWeight: "600",
                    letterSpacing: "0.1em",
                    fontVariantNumeric: "tabular-nums",
                    opacity: 0.55,
                    transition: "opacity .3s",
                    _hover: { opacity: 1 },
                    _current: { opacity: 1 },
                    "& .rail-line": { w: "4", h: "1px", bg: "currentColor", transition: "width .4s cubic-bezier(.2,.7,.2,1)", ...calm },
                    "&[data-current=true] .rail-line": { w: "10" },
                    position: "relative",
                    "& .rail-label": { position: "absolute", right: "calc(100% + 0.75rem)", top: "50%", mt: "-0.6em", opacity: 0, transform: "translateX(6px)", pointerEvents: "none", transition: "opacity .25s, transform .25s", whiteSpace: "nowrap", letterSpacing: "0.04em", ...calm },
                    "&:hover .rail-label, &:focus-visible .rail-label": { opacity: 1, transform: "none" },
                    _focusVisible: { outline: "1px solid white", outlineOffset: "3px" },
                  })}
                >
                  <span className="rail-label">{r.title}</span>
                  {r.num}
                  <span className="rail-line" />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

/** The two halves: the stage on the left, the scrolling site on the right. */
export function VersoFrame({ children }: { children: ReactNode }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const reduced = usePrefersReducedMotion();
  const colRef = useRef<HTMLDivElement>(null);
  const fallback = sectionFor(site, "hero")?.image || sectionFor(site, "about")?.image || sectionFor(site, "cta")?.image || "";
  const { now, roots, goTo } = useStageTracker(colRef, fallback);
  const peekSet = useStagePeek((s) => s.set);
  useEffect(() => () => peekSet(null), [peekSet]);
  const navCount = items.length + (reserve ? 1 : 0);

  const openIndex = useIndexSheet((s) => s.setOpen);
  const top = (
    <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6", px: { lg: "10", xl: "14" }, h: "6.5rem" })}>
      <a href={links.home} className={css(headingStyle, { fontSize: { lg: "2xl", xl: "3xl" }, lineHeight: "1", display: "flex", alignItems: "center", minW: "0", color: "white" })}>
        <BrandMark where="header" logoClass={css({ h: "12", maxW: "44" })} name={<span className={css({ truncate: true })}>{site.name}</span>} />
      </a>
      <button
        type="button"
        onClick={() => openIndex(true)}
        className={css({ display: "inline-flex", alignItems: "center", gap: "2.5", h: "10", px: "4", flexShrink: 0, rounded: "full", cursor: "pointer", fontSize: "sm", fontWeight: "600", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.6)", backdropFilter: "blur(6px)", transition: "background .25s, color .25s", _hover: { bg: "white", color: "#141110" } })}
      >
        <MenuLinesIcon size={16} />
        Index
        <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", opacity: 0.7 })}>{pad(navCount)}</span>
      </button>
    </div>
  );

  return (
    <FrameContext.Provider value={true}>
      <StageNowContext.Provider value={{ num: now.root >= 0 ? (roots[now.root]?.num ?? "") : "", title: now.root >= 0 ? (roots[now.root]?.title ?? "") : "" }}>
        <div id="top" className={css({ display: { base: "block", lg: "grid" }, gridTemplateColumns: { lg: "minmax(0, 46fr) minmax(0, 54fr)" } })}>
          <aside aria-label="Photos" className={css({ display: { base: "none", lg: "block" }, position: "sticky", top: "0", h: "100dvh", alignSelf: "start" })}>
            <Stage tracked={now} roots={roots} onRail={(i) => goTo(i, !reduced && site.theme.motion !== "none")} top={top} />
          </aside>
          <div ref={colRef} className={css({ minW: "0", position: "relative" })}>
            {children}
          </div>
        </div>
      </StageNowContext.Provider>
    </FrameContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Header and footer                                                   */
/* ------------------------------------------------------------------ */

/**
 * The right half's bar. On large screens the brand and links are on the
 * photo, so the bar shows where you are ("03 · Our story"), booking, the
 * light/dark switch and the cart. On phones it shows the brand and opens a
 * full-screen numbered index.
 */
export function DuoHeader() {
  const { site, portalRef } = useSite();
  const framed = useInFrame();
  const where = useContext(StageNowContext);
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const sheet = useIndexSheet((s) => s.open);
  const setSheet = useIndexSheet((s) => s.setOpen);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className={css({
        position: "sticky",
        top: "0",
        zIndex: "30",
        h: "4.5rem",
        bg: "color-mix(in srgb, var(--colors-site-bg) 88%, transparent)",
        backdropFilter: "saturate(1.3) blur(14px)",
        color: "site.text",
        transition: "box-shadow .3s",
        _scrolled: { boxShadow: "0 1px 0 var(--colors-site-border)" },
      })}
    >
      <div className={css({ h: "full", px: { base: "5", sm: "8", xl: "14" }, display: "flex", alignItems: "center", gap: "4" })}>
        <a href={links.home} className={cx(css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, lineHeight: "1", display: "flex", alignItems: "center", minW: "0" }), framed && css({ hideFrom: "lg" }))}>
          <BrandMark where="header" logoClass={css({ h: { base: "9", md: "10" }, maxW: "36" })} name={<span className={css({ truncate: true })}>{site.name}</span>} />
        </a>
        {framed && (
          <p aria-live="off" className={css({ hideBelow: "lg", display: "flex", alignItems: "baseline", gap: "3", minW: "0", fontSize: "sm", color: "site.muted" })}>
            {where.num && where.title ? (
              <>
                <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", fontSize: "lg", color: "site.primary" })}>{where.num}</span>
                <span className={css({ truncate: true })}>{where.title}</span>
              </>
            ) : (
              <span className={css({ truncate: true })}>{site.tagline}</span>
            )}
          </p>
        )}
        <div className={css({ ml: "auto", display: "flex", alignItems: "center", gap: { base: "2", sm: "3" } })}>
          {reserve && (
            <a href={reserve.href} className={cx(css(siteButton.raw({ size: "sm", tone: "outline" })), css({ hideBelow: "md" }))}>
              {reserve.label}
            </a>
          )}
          <SchemeToggle className={css({ hideBelow: "sm" })} />
          <CartButton />
          <button
            type="button"
            onClick={() => setSheet(true)}
            aria-label="Open navigation"
            aria-expanded={sheet}
            className={cx(
              css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", cursor: "pointer", boxShadow: "inset 0 0 0 1px currentColor" }),
              !framed && css({ hideFrom: "lg" }),
            )}
          >
            <MenuLinesIcon size={20} />
          </button>
        </div>
        {!framed && (
          <nav aria-label="Main" className={css({ hideBelow: "lg", order: "-1", display: "flex", gap: "6", fontSize: "sm", ml: "auto", mr: "4" })}>
            {items.map((l, i) => (
              <a key={l.id} href={l.href} aria-current={l.current ? "page" : undefined} className={css({ display: "inline-flex", gap: "1.5", alignItems: "baseline", _hover: { color: "site.primary" } })}>
                <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", fontSize: "xs", color: "site.muted" })}>{pad(i + 1)}</span>
                {l.label}
              </a>
            ))}
          </nav>
        )}
      </div>
      {sheet && portalRef?.current && createPortal(<IndexSheet onClose={() => setSheet(false)} />, portalRef.current)}
    </header>
  );
}

/** Full-screen numbered index for phones and tablets. */
function IndexSheet({ onClose }: { onClose: () => void }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const contact = sectionFor(site, "contact");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);
  const all = [{ id: "home", label: "Home", href: links.home, current: false }, ...items];
  return (
    <div role="dialog" aria-modal="true" aria-label="Navigation" className={css({ position: "fixed", inset: "0", zIndex: "45", bg: "site.bg", color: "site.text", display: "flex", flexDir: "column", animation: "fadeIn .25s ease", ...calm })}>
      <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "4", h: "4.5rem", px: { base: "5", sm: "8" }, borderBottomWidth: "1px", borderColor: "site.border", flexShrink: 0 })}>
        <span className={css(headingStyle, { fontSize: "xl", truncate: true })}>{site.name}</span>
        <div className={css({ display: "flex", gap: "2" })}>
          <SchemeToggle />
          <button type="button" autoFocus onClick={onClose} aria-label="Close navigation" className={css({ display: "grid", placeItems: "center", w: "10", h: "10", rounded: "full", cursor: "pointer", boxShadow: "inset 0 0 0 1px currentColor" })}>
            <CloseIcon size={18} />
          </button>
        </div>
      </div>
      <nav aria-label="Main" className={css({ flex: "1", overflowY: "auto", px: { base: "5", sm: "8" }, py: "6" })}>
        <ol>
          {all.map((l, i) => (
            <li key={l.id} className={css({ animation: "riseIn .5s cubic-bezier(.2,.7,.2,1) both", ...calm })} style={{ animationDelay: `${i * 45}ms` }}>
              <a
                href={l.href}
                onClick={onClose}
                aria-current={l.current ? "page" : undefined}
                className={css({ display: "flex", alignItems: "baseline", gap: "4", py: "3", borderBottomWidth: "1px", borderColor: "site.border", "&[aria-current=page]": { color: "site.primary" } })}
              >
                <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", fontSize: "lg", color: "site.primary", w: "8", flexShrink: 0 })}>{pad(i)}</span>
                <span className={css(headingStyle, { fontSize: "clamp(2rem, 8vw, 3rem)", lineHeight: "1.1" })}>{l.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className={css({ p: { base: "5", sm: "8" }, pb: "max(1.25rem, env(safe-area-inset-bottom))", display: "flex", flexWrap: "wrap", gap: "3", alignItems: "center", borderTopWidth: "1px", borderColor: "site.border" })}>
        {reserve && (
          <a href={reserve.href} onClick={onClose} className={css(siteButton.raw({ size: "lg" }), { flex: "1" })}>
            {reserve.label}
          </a>
        )}
        {contact?.phone && (
          <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={css(siteButton.raw({ size: "lg", tone: "outline" }), { flex: "1" })}>
            Call
          </a>
        )}
      </div>
    </div>
  );
}

/** Split footer: the name large on the brand colour beside ruled columns of details. */
export function DuoFooter() {
  const { site } = useSite();
  const links = useSiteLinks();
  const { items, reserve } = useNavigation();
  const contact = sectionFor(site, "contact");
  const year = new Date().getFullYear();
  const colTitle = css({ fontSize: "xs", fontWeight: "600", letterSpacing: "0.22em", textTransform: "uppercase", color: "site.muted", mb: "3" });
  return (
    <footer className={css({ display: "grid", gridTemplateColumns: { base: "1fr", lg: "minmax(0, 46fr) minmax(0, 54fr)" }, borderTopWidth: "1px", borderColor: "site.border" })}>
      <div className={css({ bg: "site.primary", color: "site.onPrimary", px: { base: "5", sm: "8", lg: "10", xl: "14" }, py: { base: "12", lg: "14" }, display: "flex", flexDir: "column", justifyContent: "space-between", gap: "10", minH: { lg: "30rem" } })}>
        <div>
          <a href={links.home} className={css(headingStyle, { fontSize: "clamp(2.6rem, 5vw, 4.75rem)", lineHeight: "0.95", display: "inline-flex" })}>
            <BrandMark where="footer" stack logoClass={css({ h: "16", maxW: "48" })} className={css({ alignItems: "flex-start!" })} name={<span>{site.name}</span>} />
          </a>
          {site.tagline && <p className={css({ mt: "5", fontSize: "lg", opacity: 0.85, maxW: "34ch" })}>{site.tagline}</p>}
        </div>
        <div className={css({ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "6" })}>
          {site.footer.note && <p className={css(headingStyle, { fontStyle: "italic", fontSize: "2xl", maxW: "24ch", lineHeight: "1.2" })}>{site.footer.note}</p>}
          {reserve && (
            <a href={reserve.href} className={siteButton({ tone: "inverse" })}>
              {reserve.label}
            </a>
          )}
        </div>
      </div>
      <div className={css({ bg: "site.surface", px: { base: "5", sm: "8", lg: "10", xl: "14" }, py: { base: "12", lg: "14" }, display: "flex", flexDir: "column", gap: "10" })}>
        <div className={css({ display: "grid", gap: "8", gridTemplateColumns: { base: "1fr", sm: "repeat(3, minmax(0, 1fr))" } })}>
          {contact?.address && (
            <div>
              <p className={colTitle}>Visit</p>
              <p className={css({ whiteSpace: "pre-line", lineHeight: "1.6" })}>{contact.address}</p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`} target="_blank" rel="noreferrer" className={css({ display: "inline-block", mt: "2", fontSize: "sm", fontWeight: "600", color: "site.primary", textDecoration: "underline", textUnderlineOffset: "4px" })}>
                Directions
              </a>
            </div>
          )}
          {contact && contact.hours.length > 0 && (
            <div>
              <p className={colTitle}>Hours</p>
              <ul className={css({ display: "grid", gap: "2", fontSize: "sm" })}>
                {contact.hours.map((h, i) => (
                  <li key={i}>
                    <span className={css({ display: "block", color: "site.muted" })}>{h.days}</span>
                    <span className={css({ fontWeight: "600" })}>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(contact?.phone || contact?.email || contact?.whatsapp) && (
            <div>
              <p className={colTitle}>Contact</p>
              <ul className={css({ display: "grid", gap: "2", fontSize: "sm", "& a": { _hover: { color: "site.primary" } } })}>
                {contact.phone && (
                  <li>
                    <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a>
                  </li>
                )}
                {contact.whatsapp && (
                  <li>
                    <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">
                      WhatsApp
                    </a>
                  </li>
                )}
                {contact.email && (
                  <li>
                    <a href={`mailto:${contact.email}`} className={css({ wordBreak: "break-all" })}>
                      {contact.email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
        <nav aria-label="Footer" className={css({ borderTopWidth: "1px", borderColor: "site.border", pt: "6" })}>
          <ul className={css({ display: "flex", flexWrap: "wrap", columnGap: "6", rowGap: "3" })}>
            {[...items, ...(reserve ? [reserve] : [])].map((l, i) => (
              <li key={l.id}>
                <a href={l.href} className={css({ display: "inline-flex", alignItems: "baseline", gap: "1.5", fontWeight: "500", _hover: { color: "site.primary" } })}>
                  <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", fontSize: "xs", color: "site.muted" })}>{pad(i + 1)}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={css({ mt: "auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4", fontSize: "xs", color: "site.muted" })}>
          <SocialLinks social={site.social} className={css({ color: "site.text" })} />
          <p>
            © {year} {site.name}
            {site.footer.legal ? ` · ${site.footer.legal}` : ""}
          </p>
          <a href="#top" className={css({ display: "inline-flex", alignItems: "center", gap: "2", fontWeight: "600", color: "site.text", "& svg": { transform: "rotate(90deg)" } })}>
            <ArrowLeftIcon size={14} />
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

const wrap = css({ px: { base: "5", sm: "8", xl: "14" }, py: { base: "14", md: "20", xl: "24" }, borderTopWidth: "1px", borderColor: "site.border", scrollMarginTop: "4.5rem" });
const inner = css({ maxW: "52rem", mx: "auto" });

function FolioHead({ num, eyebrow, heading, text }: { num: string; eyebrow?: string; heading?: string; text?: string }) {
  return (
    <div data-reveal className={css({ mb: { base: "8", md: "12" } })}>
      <div className={css({ display: "flex", alignItems: "center", gap: "4", mb: "5", fontSize: "xs", fontWeight: "600", letterSpacing: "0.24em", textTransform: "uppercase", color: "site.muted" })}>
        <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", fontSize: "2xl", letterSpacing: "0", textTransform: "none", color: "site.primary", fontWeight: "400" })}>{num}</span>
        <span aria-hidden className={css({ w: "12", h: "1px", bg: "site.border" })} />
        {eyebrow && <span>{eyebrow}</span>}
      </div>
      {heading && <h2 className={css(headingStyle, { fontSize: "clamp(2.3rem, 4.2vw, 4rem)", lineHeight: "1.02", color: "site.text" })}>{heading}</h2>}
      {text && <p className={css({ mt: "4", color: "site.muted", fontSize: { base: "md", md: "lg" }, lineHeight: "1.65", maxW: "52ch" })}>{text}</p>}
    </div>
  );
}

/** The section's photo inline: on phones and tablets in the frame, at every width outside it. */
function Plate({ src, ratio, className, children }: { src?: string; ratio: string; className?: string; children?: ReactNode }) {
  const framed = useInFrame();
  if (!src) return null;
  return (
    <div data-reveal style={{ aspectRatio: ratio }} className={cx(css({ position: "relative", overflow: "hidden", bg: "site.surface", rounded: "min(var(--radii-site), 6px)" }), framed && css({ hideFrom: "lg" }), className)}>
      <img src={resized(src, 1200)} alt="" loading="lazy" className={coverImage} />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export function FolioHero({ section }: { section: SectionOf<"hero"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const ordering = useOrdering();
  const { reserve } = useNavigation();
  const contact = sectionFor(site, "contact");
  const about = sectionFor(site, "about");
  const today = contact?.hours[0];
  const secondary = reserve ? { href: reserve.href, label: reserve.label } : about?.visible ? { href: links.section(about.id), label: section.secondaryCtaLabel || "Our story" } : null;
  const facts = [
    today && { label: "Open", value: today.time, note: today.days },
    contact?.address && { label: "Find us", value: contact.address.split("\n")[0], note: contact.address.split("\n")[1] ?? "" },
    contact?.phone && { label: "Call", value: contact.phone, note: "", href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
  ].filter(Boolean) as { label: string; value: string; note: string; href?: string }[];

  return (
    <section
      id={section.id}
      {...stage({ src: section.image, num: "", title: site.name, kicker: site.tagline, slides: section.slides })}
      className={css({ px: { base: "5", sm: "8", xl: "14" }, pt: { base: "5", lg: "16" }, pb: { base: "12", lg: "10" }, minH: { lg: "calc(100dvh - 4.5rem)" }, display: "flex", flexDir: "column" })}
    >
      <Plate src={section.image} ratio="4 / 5" className={css({ maxH: "50svh", w: "full", mb: "8" })} />
      <div className={cx(inner, css({ w: "full", my: { lg: "auto" } }))}>
        {section.eyebrow && (
          <p data-reveal className={css({ display: "flex", alignItems: "center", gap: "4", fontSize: "xs", fontWeight: "600", letterSpacing: "0.26em", textTransform: "uppercase", color: "site.muted", mb: { base: "5", md: "7" } })}>
            <span aria-hidden className={css({ w: "12", h: "1px", bg: "site.primary" })} />
            {section.eyebrow}
          </p>
        )}
        <h1 data-reveal className={css(headingStyle, { fontSize: "clamp(3rem, 6.4vw, 7rem)", lineHeight: "0.95", color: "site.text" })}>
          {section.heading}
        </h1>
        {section.subheading && (
          <p data-reveal className={css({ mt: { base: "5", md: "7" }, fontSize: { base: "md", md: "lg" }, lineHeight: "1.7", color: "site.muted", maxW: "46ch" })}>
            {section.subheading}
          </p>
        )}
        <div data-reveal className={css({ mt: { base: "8", md: "10" }, display: "flex", flexWrap: "wrap", alignItems: "center", gap: { base: "3", sm: "6" } })}>
          <a href={links.menu} className={siteButton({ size: "lg" })}>
            {ordering ? section.ctaLabel || "Order online" : "See the menu"}
          </a>
          {secondary && (
            <a href={secondary.href} className={css({ display: "inline-flex", alignItems: "center", gap: "3", fontWeight: "600", py: "3", "& .ln": { w: "8", h: "1px", bg: "currentColor", transition: "width .35s cubic-bezier(.2,.7,.2,1)", ...calm }, "&:hover .ln": { w: "14" } })}>
              <span className="ln" />
              {secondary.label}
            </a>
          )}
        </div>
      </div>
      {facts.length > 0 && (
        <dl data-reveal className={cx(inner, css({ w: "full", mt: { base: "12", lg: "16" }, display: "grid", gridTemplateColumns: { base: "1fr", sm: "repeat(3, minmax(0, 1fr))" }, borderTopWidth: "1px", borderColor: "site.border" }))}>
          {facts.map((f, i) => (
            <div key={f.label} className={cx(css({ pt: "5", pb: { base: "4", sm: "0" }, pr: "4" }), i > 0 && css({ borderTopWidth: { base: "1px", sm: "0" }, borderLeftWidth: { sm: "1px" }, borderColor: "site.border", pl: { sm: "5" } }))}>
              <dt className={css({ fontSize: "xs", fontWeight: "600", letterSpacing: "0.22em", textTransform: "uppercase", color: "site.muted", mb: "1.5" })}>{f.label}</dt>
              <dd className={css({ fontWeight: "600" })}>{f.href ? <a href={f.href}>{f.value}</a> : f.value}</dd>
              {f.note && <dd className={css({ fontSize: "sm", color: "site.muted" })}>{f.note}</dd>}
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Highlights                                                          */
/* ------------------------------------------------------------------ */

export function FolioHighlights({ section }: { section: SectionOf<"highlights"> }) {
  const num = useFolioNum("highlights");
  if (!section.items.length) return null;
  return (
    <section id={section.id} {...stage({ src: section.image, num, title: stageLabel.highlights!, root: true })} className={wrap}>
      <ul className={cx(inner, css({ display: "grid", gridTemplateColumns: { base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, borderTopWidth: "1px", borderLeftWidth: { sm: "1px" }, borderColor: "site.border" }))}>
        {section.items.map((it, i) => (
          <li key={i} data-reveal style={{ transitionDelay: `${i * 70}ms` }} className={css({ p: { base: "6", md: "8" }, px: { base: "0", sm: "8" }, borderBottomWidth: "1px", borderRightWidth: { sm: "1px" }, borderColor: "site.border" })}>
            <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", color: "site.primary" })}>{pad(i + 1)}</span>
            <p className={css(headingStyle, { fontSize: "clamp(2rem, 3vw, 2.75rem)", mt: "3", color: "site.text" })}>{it.title}</p>
            <p className={css({ mt: "2", color: "site.muted", fontSize: "sm", lineHeight: "1.6" })}>{it.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Menu                                                                */
/* ------------------------------------------------------------------ */

/** How many categories and dishes the home page shows before "Full menu". */
const TEASER_CATEGORIES = 6;
const TEASER_DISHES = 3;

const categoryPhoto = (c: SahlCategory) => c.itemsData.find((i) => i.img_url && i.available)?.img_url ?? c.itemsData.find((i) => i.img_url)?.img_url ?? "";

/**
 * Numbered categories. Home: every category in the index, the first six
 * with three dishes each. Full menu: every dish, a sticky numbered index
 * and search. Inside the frame the stage shows each category's photo; in
 * the menu overlay this draws its own split.
 */
export function FolioMenu({ section, full = false }: { section: SectionOf<"menu">; full?: boolean }) {
  const { menu, store } = useSite();
  const framed = useInFrame();
  const links = useSiteLinks();
  const add = useCart((s) => s.add);
  const num = useFolioNum("menu");
  const [active, setActive] = useState<{ item: SahlItem; categoryId: string } | null>(null);
  const [query, setQuery] = useState("");
  const all = useMemo(() => menu.filter((c) => c.itemsData.length), [menu]);
  const categories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!full || !q) return all;
    return all.map((c) => ({ ...c, itemsData: c.itemsData.filter((i) => `${i.title} ${i.description ?? ""}`.toLowerCase().includes(q)) })).filter((c) => c.itemsData.length);
  }, [all, full, query]);
  const numberOf = (c: SahlCategory) => pad(all.findIndex((x) => x._id === c._id) + 1);

  const open = (item: SahlItem, categoryId: string) => item.available && setActive({ item, categoryId });
  const quickAdd = (item: SahlItem, categoryId: string) => {
    if (item.addOns?.length) return open(item, categoryId);
    add(store.storeId, { itemId: item._id, categoryId, title: item.title, unitPrice: item.price, quantity: 1, addOns: [] });
  };
  const dialog = active && <ItemDialog item={active.item} categoryId={active.categoryId} onClose={() => setActive(null)} />;

  if (!full) {
    const shown = all.slice(0, TEASER_CATEGORIES);
    return (
      <section id={section.id} {...stage({ src: shown[0] ? categoryPhoto(shown[0]) : "", num, title: stageLabel.menu!, kicker: section.eyebrow, root: true })} className={wrap}>
        <div className={inner}>
          <FolioHead num={num} eyebrow={section.eyebrow || "Menu"} heading={section.heading} />
          <CategoryIndex categories={all} numberOf={numberOf} hrefFor={(c) => (shown.includes(c) ? `#home-cat-${c._id}` : links.menu)} />
          {shown.map((c) => (
            <FolioCategory key={c._id} teaser category={c} num={numberOf(c)} items={teaserItems(c)} onOpen={open} onAdd={quickAdd} more={c.itemsData.length - teaserItems(c).length} />
          ))}
          <div data-reveal className={css({ mt: { base: "10", md: "14" }, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4", pt: "8", borderTopWidth: "1px", borderColor: "site.border" })}>
            <p className={css({ color: "site.muted", fontSize: "sm" })}>
              {all.length} {all.length === 1 ? "category" : "categories"} · {all.reduce((n, c) => n + c.itemsData.length, 0)} dishes
            </p>
            <a href={links.menu} className={siteButton({ size: "lg" })}>
              Full menu
            </a>
          </div>
        </div>
        {dialog}
      </section>
    );
  }

  const list = (
    <div className={css({ minW: "0" })}>
      <FullIndex categories={categories} numberOf={numberOf} query={query} setQuery={setQuery} />
      {categories.length === 0 && <p className={css({ textAlign: "center", color: "site.muted", py: "16" })}>Nothing matches “{query}”. Try another dish or ingredient.</p>}
      {categories.map((c) => (
        <FolioCategory key={c._id} category={c} num={numberOf(c)} items={c.itemsData} onOpen={open} onAdd={quickAdd} />
      ))}
    </div>
  );

  if (framed) {
    return (
      <section id="menu-all" className={css({ px: { base: "5", sm: "8", xl: "14" }, pb: { base: "24", md: "28" } })}>
        <div className={inner}>{list}</div>
        {dialog}
      </section>
    );
  }
  return (
    <section id="menu-all" className={css({ px: { base: "5", md: "8" }, pb: { base: "24", md: "28" } })}>
      <SplitMenu>{list}</SplitMenu>
      {dialog}
    </section>
  );
}

/** Outside the frame (the menu overlay, other header styles): its own photo side from 1024px. */
function SplitMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { menu } = useSite();
  const first = menu.map(categoryPhoto).find(Boolean) ?? "";
  const { now } = useStageTracker(ref, first);
  return (
    <FrameContext.Provider value={true}>
      <div className={css({ maxW: "84rem", mx: "auto", display: { base: "block", lg: "grid" }, gridTemplateColumns: { lg: "minmax(0, 40fr) minmax(0, 60fr)" }, gap: { lg: "12" } })}>
        <div className={css({ hideBelow: "lg", position: "sticky", top: "calc(var(--menu-sticky-top, 4.5rem) + 1.5rem)", h: "calc(100dvh - var(--menu-sticky-top, 4.5rem) - 7rem)", mt: "6", alignSelf: "start", rounded: "min(var(--radii-site), 8px)", overflow: "hidden" })}>
          <Stage tracked={now} />
        </div>
        <div ref={ref}>{children}</div>
      </div>
    </FrameContext.Provider>
  );
}

function teaserItems(c: SahlCategory) {
  return [...c.itemsData].sort((a, b) => Number(b.available) - Number(a.available) || Number(!!b.img_url) - Number(!!a.img_url)).slice(0, TEASER_DISHES);
}

/** Up to 12 numbered categories on the home page; any more go to the full menu. */
function CategoryIndex({ categories, numberOf, hrefFor }: { categories: SahlCategory[]; numberOf: (c: SahlCategory) => string; hrefFor: (c: SahlCategory) => string }) {
  const links = useSiteLinks();
  const listed = categories.slice(0, 12);
  const rest = categories.length - listed.length;
  return (
    <nav aria-label="Menu categories" data-reveal className={css({ mb: { base: "4", md: "6" } })}>
      <ol className={css({ display: "flex", flexWrap: "wrap", columnGap: "5", rowGap: "2" })}>
        {rest > 0 && (
          <li className={css({ order: "1" })}>
            <a href={links.menu} className={css({ fontSize: "sm", fontWeight: "600", color: "site.primary" })}>
              +{rest} more
            </a>
          </li>
        )}
        {listed.map((c) => (
          <li key={c._id}>
            <a href={hrefFor(c)} className={css({ display: "inline-flex", alignItems: "baseline", gap: "1.5", maxW: "16rem", fontSize: "sm", fontWeight: "500", color: "site.muted", transition: "color .2s", _hover: { color: "site.text" }, "& > span:last-child": { truncate: true } })}>
              <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", color: "site.primary" })}>{numberOf(c)}</span>
              <span>{c.name}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Full menu: sticky numbered index that follows the scroll, and search. */
function FullIndex({ categories, numberOf, query, setQuery }: { categories: SahlCategory[]; numberOf: (c: SahlCategory) => string; query: string; setQuery: (q: string) => void }) {
  const ids = categories.map((c) => c._id);
  const [current, setCurrent] = useState<string | undefined>(ids[0]);
  const navRef = useRef<HTMLElement>(null);
  const key = ids.join(",");
  useEffect(() => {
    setCurrent(ids[0]);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent((e.target as HTMLElement).dataset.category);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    document.querySelectorAll("[data-category]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    navRef.current?.querySelector<HTMLElement>("[data-current=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [current]);
  return (
    <div className={css({ position: "sticky", top: "var(--menu-sticky-top, 4.5rem)", zIndex: "20", bg: "site.bg", mx: { base: "-5", sm: "0" }, px: { base: "5", sm: "0" }, pt: "4", pb: "3", mb: "4", display: "flex", flexDir: { base: "column", md: "row" }, gap: "3", alignItems: { md: "center" }, borderBottomWidth: "1px", borderColor: "site.border" })}>
      <nav ref={navRef} aria-label="Menu categories" className={css({ display: "flex", gap: "5", overflowX: "auto", scrollbarWidth: "none", minW: "0", flex: "1" })}>
        {categories.map((c) => (
          <a
            key={c._id}
            href={`#cat-${c._id}`}
            data-current={current === c._id}
            className={css({ display: "inline-flex", alignItems: "baseline", gap: "1.5", whiteSpace: "nowrap", py: "1.5", fontSize: "sm", fontWeight: "500", color: "site.muted", borderBottomWidth: "1px", borderColor: "transparent", transition: "color .2s, border-color .2s", _hover: { color: "site.text" }, _current: { color: "site.text", borderColor: "site.primary" } })}
          >
            <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", color: "site.primary" })}>{numberOf(c)}</span>
            {c.name}
          </a>
        ))}
      </nav>
      <label className={css({ position: "relative", flexShrink: 0, w: { base: "full", md: "56" } })}>
        <span className={css({ srOnly: true })}>Search the menu</span>
        <span className={css({ position: "absolute", left: "0", top: "50%", transform: "translateY(-50%)", color: "site.muted", pointerEvents: "none" })}>
          <SearchIcon size={16} />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search dishes"
          className={css({ w: "full", h: "10", pl: "7", bg: "transparent", color: "site.text", fontSize: "sm", borderBottomWidth: "1px", borderColor: "site.border", _placeholder: { color: "site.muted" }, _focusVisible: { outline: "none", borderColor: "site.primary" } })}
        />
      </label>
    </div>
  );
}

function FolioCategory({
  category,
  num,
  items,
  onOpen,
  onAdd,
  more = 0,
  teaser = false,
}: {
  teaser?: boolean;
  category: SahlCategory;
  num: string;
  items: SahlItem[];
  onOpen: (i: SahlItem, c: string) => void;
  onAdd: (i: SahlItem, c: string) => void;
  more?: number;
}) {
  const links = useSiteLinks();
  const photo = categoryPhoto(category);
  return (
    <div id={`${teaser ? "home-cat" : "cat"}-${category._id}`} data-category={teaser ? undefined : category._id} {...stage({ src: photo, num, title: category.name, kicker: "Menu" })} className={css({ pt: { base: "10", md: "14" }, scrollMarginTop: { base: "11rem", md: "9rem" } })}>
      <Plate src={photo} ratio="16 / 7" className={css({ mb: "6" })} />
      <div data-reveal className={css({ display: "flex", alignItems: "baseline", gap: "4", mb: "2" })}>
        <span className={css(headingStyle, { fontStyle: "italic", fontSize: "clamp(2.25rem, 3.5vw, 3.25rem)", color: "site.primary", lineHeight: "1" })}>{num}</span>
        <h3 className={css(headingStyle, { fontSize: "clamp(1.75rem, 2.6vw, 2.5rem)", color: "site.text", minW: "0" })}>{category.name}</h3>
        <span aria-hidden className={css({ flex: "1", h: "1px", bg: "site.border", minW: "6", alignSelf: "center" })} />
        <span className={css({ fontSize: "xs", fontWeight: "600", letterSpacing: "0.16em", textTransform: "uppercase", color: "site.muted", whiteSpace: "nowrap" })}>
          {category.itemsData.length} {category.itemsData.length === 1 ? "dish" : "dishes"}
        </span>
      </div>
      <ul>
        {items.map((item, i) => (
          <FolioItem key={item._id} item={item} index={i} onOpen={() => onOpen(item, category._id)} onAdd={() => onAdd(item, category._id)} />
        ))}
      </ul>
      {more > 0 && (
        <a href={links.menu} className={css({ display: "inline-flex", alignItems: "center", gap: "2", mt: "4", fontSize: "sm", fontWeight: "600", color: "site.primary", _hover: { textDecoration: "underline", textUnderlineOffset: "4px" } })}>
          {more} more in {category.name}
          <span aria-hidden>→</span>
        </a>
      )}
    </div>
  );
}

const stretched = css({
  textAlign: "left",
  cursor: "pointer",
  _after: { content: '""', position: "absolute", inset: "0", zIndex: "0" },
  _focusVisible: { outline: "none", _after: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "-2px" } },
  _disabled: { cursor: "default" },
});

function FolioItem({ item, index, onOpen, onAdd }: { item: SahlItem; index: number; onOpen: () => void; onAdd: () => void }) {
  const { store } = useSite();
  const peek = useStagePeek((s) => s.set);
  const show = () => item.img_url && peek(item.img_url);
  const hide = () => peek(null);
  return (
    <li
      data-reveal
      style={{ transitionDelay: `${(index % 4) * 60}ms` }}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      className={css({
        position: "relative",
        display: "grid",
        gridTemplateColumns: { base: "4.5rem minmax(0, 1fr) auto", lg: "minmax(0, 1fr) auto" },
        columnGap: { base: "4", md: "6" },
        alignItems: "start",
        py: { base: "5", md: "6" },
        borderBottomWidth: "1px",
        borderColor: "site.border",
        "&[data-soldout=true]": { opacity: 0.55 },
        "& .dish-name": { transition: "color .25s" },
        "&:hover .dish-name": { color: "site.primary" },
      })}
      data-soldout={!item.available}
    >
      <div className={css({ hideFrom: "lg", w: "4.5rem", h: "4.5rem", rounded: "min(var(--radii-site), 6px)", overflow: "hidden", bg: "site.surface" })}>
        {item.img_url ? (
          <img src={resized(item.img_url, 180, 180)} alt="" loading="lazy" className={coverImage} />
        ) : (
          <span className={css(headingStyle, { display: "grid", placeItems: "center", h: "full", fontStyle: "italic", color: "site.primary" })}>{item.title.slice(0, 1)}</span>
        )}
      </div>
      <div className={css({ minW: "0" })}>
        <div className={css({ display: "flex", alignItems: "center", gap: "2" })}>
          <FoodTypeMark type={item.food_type} />
          <button type="button" onClick={onOpen} disabled={!item.available} className={cx(stretched, "dish-name", css(headingStyle, { fontSize: { base: "xl", md: "2xl" }, lineHeight: "1.15", color: "site.text" }))}>
            {item.title}
          </button>
        </div>
        {item.description && <p className={css({ mt: "1.5", color: "site.muted", fontSize: "sm", lineHeight: "1.55", lineClamp: "2", maxW: "52ch" })}>{item.description}</p>}
        <OptionsLine item={item} onOpen={onOpen} />
      </div>
      <div className={css({ display: "flex", flexDir: "column", alignItems: "flex-end", gap: "3", gridColumn: { base: "3", lg: "2" } })}>
        <span className={css({ fontWeight: "600", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" })}>{formatPrice(item.price, store.currency)}</span>
        <FolioOrder item={item} onAdd={onAdd} onOpen={onOpen} />
      </div>
    </li>
  );
}

/** "Pick 1" / "Pick 2 to 3" / "Up to 2", from Sahl's min_selectable and max_selectable. */
function rule(g: SahlAddOnGroup): string {
  const min = g.min_selectable ?? 0;
  const max = g.max_selectable;
  if (min > 0 && min === max) return `pick ${min}`;
  if (min > 0) return `pick ${min} to ${max}`;
  return max === 1 ? "optional" : `up to ${max}`;
}

/** The dish's choices, with how many to pick, so guests know before they open it. */
function OptionsLine({ item, onOpen }: { item: SahlItem; onOpen: () => void }) {
  const groups = (item.addOns ?? []).filter((g) => g.active !== false);
  if (!groups.length || !item.available) return null;
  return (
    <button type="button" onClick={onOpen} className={css({ position: "relative", zIndex: "1", mt: "2.5", display: "block", fontSize: "xs", lineHeight: "1.7", color: "site.muted", textAlign: "left", cursor: "pointer", _hover: { color: "site.text" } })}>
      <span className={css({ color: "site.primary", display: "inline-block", verticalAlign: "-2px", mr: "1.5" })}>
        <SlidersIcon size={13} />
      </span>
      {groups.map((g, i) => (
        <span key={g._id}>
          <span className={css({ fontWeight: "600" })}>{g.title}</span> ({rule(g)}){i < groups.length - 1 ? " · " : ""}
        </span>
      ))}
    </button>
  );
}

/**
 * Verso's add control: a ruled "Add +" that turns into a square hairline
 * stepper. A dish with options opens them on Add and on +.
 */
function FolioOrder({ item, onAdd, onOpen }: { item: SahlItem; onAdd: () => void; onOpen: () => void }) {
  const ordering = useOrdering();
  const { store } = useSite();
  const lines = useStoreCart(store.storeId).filter((l) => l.itemId === item._id);
  const quantity = lines.reduce((n, l) => n + l.quantity, 0);
  const setQuantity = useCart((s) => s.setQuantity);
  const layer = css({ position: "relative", zIndex: "1" });
  if (!item.available) return <span className={cx(layer, css({ fontSize: "xs", fontWeight: "600", letterSpacing: "0.14em", textTransform: "uppercase", color: "site.muted" }))}>Sold out</span>;
  if (!ordering) return null;
  const hasOptions = Boolean(item.addOns?.length);
  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        aria-label={hasOptions ? `Add ${item.title}, choose options` : `Add ${item.title}`}
        className={cx(
          layer,
          css({ display: "inline-flex", alignItems: "center", gap: "1.5", py: "1", fontSize: "xs", fontWeight: "700", letterSpacing: "0.16em", textTransform: "uppercase", color: "site.primary", cursor: "pointer", borderBottomWidth: "1.5px", borderColor: "currentColor", transition: "gap .25s", _hover: { gap: "2.5" }, _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "3px" }, ...calm }),
        )}
      >
        {hasOptions ? "Choose" : "Add"}
        <PlusIcon size={13} />
      </button>
    );
  }
  const last = lines[lines.length - 1];
  const btn = css({ display: "grid", placeItems: "center", w: "8", h: "8", cursor: "pointer", color: "site.text", transition: "background .2s", _hover: { bg: "color-mix(in srgb, var(--colors-site-primary) 12%, transparent)" }, _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "-2px" } });
  return (
    <div role="group" aria-label={`${item.title} in your order`} className={cx(layer, css({ display: "inline-flex", alignItems: "center", boxShadow: "inset 0 0 0 1px var(--colors-site-text)", rounded: "min(var(--radii-site), 4px)", animation: "popIn .3s cubic-bezier(.2,.7,.2,1)", ...calm }))}>
      <button type="button" className={btn} onClick={() => setQuantity(store.storeId, last.key, last.quantity - 1)} aria-label={quantity === 1 ? `Remove ${item.title}` : `One less ${item.title}`}>
        {quantity === 1 ? <TrashIcon size={14} /> : <MinusIcon size={14} />}
      </button>
      <span aria-live="polite" className={css({ minW: "7", textAlign: "center", fontWeight: "700", fontSize: "sm", fontVariantNumeric: "tabular-nums" })}>
        {quantity}
      </span>
      <button type="button" className={btn} onClick={() => (hasOptions ? onOpen() : setQuantity(store.storeId, last.key, last.quantity + 1))} aria-label={hasOptions ? `Add another ${item.title}, choose options` : `One more ${item.title}`}>
        <PlusIcon size={14} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* About, offers, gallery, reviews, booking, contact                   */
/* ------------------------------------------------------------------ */

export function FolioAbout({ section }: { section: SectionOf<"about"> }) {
  const num = useFolioNum("about");
  const paragraphs = section.body.split(/\n+/).filter(Boolean);
  return (
    <section id={section.id} {...stage({ src: section.image, num, title: stageLabel.about!, kicker: section.eyebrow, root: true })} className={wrap}>
      <div className={inner}>
        <FolioHead num={num} eyebrow={section.eyebrow} heading={section.heading} />
        <Plate src={section.image} ratio="4 / 3" className={css({ mb: "8" })} />
        <div className={css({ display: "grid", gap: { base: "8", md: "12" }, gridTemplateColumns: { base: "1fr", md: section.image2 ? "minmax(0, 1fr) 13rem" : "1fr" } })}>
          <div data-reveal>
            {paragraphs.map((p, i) => (
              <p key={i} className={cx(css({ color: "site.muted", lineHeight: "1.8", mb: "5" }), i === 0 && css({ color: "site.text", fontSize: { base: "lg", md: "xl" }, lineHeight: "1.6" }))}>
                {p}
              </p>
            ))}
            {section.signature && <p className={css(headingStyle, { fontStyle: "italic", fontSize: "3xl", color: "site.primary", mt: "6" })}>{section.signature}</p>}
          </div>
          {section.image2 && (
            <figure data-reveal className={css({ alignSelf: "end" })}>
              <div className={css({ aspectRatio: "3 / 4", overflow: "hidden", rounded: "min(var(--radii-site), 6px)" })}>
                <img src={resized(section.image2, 600)} alt="" loading="lazy" className={coverImage} />
              </div>
              {section.badge && <figcaption className={css({ mt: "3", fontSize: "xs", fontWeight: "600", letterSpacing: "0.22em", textTransform: "uppercase", color: "site.muted" })}>{section.badge}</figcaption>}
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}

export function FolioOffers({ section }: { section: SectionOf<"offers"> }) {
  const num = useFolioNum("offers");
  const links = useSiteLinks();
  const ordering = useOrdering();
  const [copied, setCopied] = useState("");
  if (!section.items.length) return null;
  const copy = (code: string) => {
    void navigator.clipboard?.writeText(code).then(() => {
      setCopied(code);
      setTimeout(() => setCopied(""), 1800);
    });
  };
  return (
    <section id={section.id} {...stage({ src: section.items[0]?.image, num, title: stageLabel.offers!, root: true })} className={wrap}>
      <div className={inner}>
        {section.heading && <FolioHead num={num} eyebrow="Offers" heading={section.heading} />}
        <ol className={css({ borderTopWidth: "1px", borderColor: "site.border" })}>
          {section.items.map((o, i) => (
            <li key={i} data-reveal {...stage({ src: o.image, num: pad(i + 1), title: o.title, kicker: "Offer" })} className={css({ py: { base: "7", md: "9" }, borderBottomWidth: "1px", borderColor: "site.border", display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", columnGap: { base: "4", md: "8" } })}>
              <span className={css(headingStyle, { fontStyle: "italic", fontSize: "clamp(2rem, 3vw, 2.75rem)", color: "site.primary", lineHeight: "1" })}>{pad(i + 1)}</span>
              <div>
                <Plate src={o.image} ratio="16 / 9" className={css({ mb: "5" })} />
                <h3 className={css(headingStyle, { fontSize: "clamp(1.6rem, 2.4vw, 2.25rem)", color: "site.text" })}>{o.title}</h3>
                <p className={css({ mt: "2", color: "site.muted", lineHeight: "1.6", maxW: "50ch" })}>{o.description}</p>
                <div className={css({ mt: "5", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4" })}>
                  {o.code && (
                    <button
                      type="button"
                      onClick={() => copy(o.code)}
                      aria-label={`Copy code ${o.code}`}
                      className={css({ display: "inline-flex", alignItems: "center", gap: "3", px: "4", h: "10", fontFamily: "ui-monospace, monospace", fontSize: "sm", fontWeight: "600", letterSpacing: "0.12em", borderWidth: "1px", borderStyle: "dashed", borderColor: "site.text", rounded: "min(var(--radii-site), 4px)", cursor: "pointer", _hover: { bg: "site.surface" } })}
                    >
                      {o.code}
                      <span className={css({ fontFamily: "siteBody", fontSize: "xs", letterSpacing: "0.04em", color: "site.muted", display: "inline-flex", alignItems: "center", gap: "1" })}>
                        {copied === o.code ? (
                          <>
                            <CheckIcon size={12} /> Copied
                          </>
                        ) : (
                          "Copy"
                        )}
                      </span>
                    </button>
                  )}
                  <a href={links.menu} className={css({ fontSize: "sm", fontWeight: "600", color: "site.primary", textDecoration: "underline", textUnderlineOffset: "4px" })}>
                    {ordering ? "Order with this offer" : "See the menu"}
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** A contact sheet: numbered thumbnails that show large on the stage, and open full screen. */
export function FolioGallery({ section }: { section: SectionOf<"gallery"> }) {
  const num = useFolioNum("gallery");
  const { portalRef } = useSite();
  const peek = useStagePeek((s) => s.set);
  const images = section.images.filter((i) => i.src);
  const [open, setOpen] = useState<number | null>(null);
  if (!images.length) return null;
  return (
    <section id={section.id} {...stage({ src: images[0].src, num, title: stageLabel.gallery!, root: true })} className={wrap}>
      <div className={inner}>
        {section.heading && <FolioHead num={num} eyebrow="Gallery" heading={section.heading} />}
        <ul className={css({ display: "grid", gridTemplateColumns: { base: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))" }, gap: { base: "3", md: "4" } })}>
          {images.map((img, i) => (
            <li key={i} data-reveal style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                onMouseEnter={() => peek(img.src)}
                onMouseLeave={() => peek(null)}
                onFocus={() => peek(img.src)}
                onBlur={() => peek(null)}
                aria-label={`Open photo ${i + 1}${img.alt ? `: ${img.alt}` : ""}`}
                className={css({ display: "block", w: "full", textAlign: "left", cursor: "zoom-in", "& img": { transition: "transform .8s cubic-bezier(.2,.7,.2,1), filter .4s", ...calm }, "&:hover img": { transform: "scale(1.05)" }, _focusVisible: { outline: "2px solid", outlineColor: "site.primary", outlineOffset: "3px" } })}
              >
                <span className={css({ display: "block", aspectRatio: "4 / 5", overflow: "hidden", rounded: "min(var(--radii-site), 6px)", bg: "site.surface" })}>
                  <img src={resized(img.src, 600, 750)} alt={img.alt} loading="lazy" className={coverImage} />
                </span>
                <span className={css({ display: "flex", gap: "2", mt: "2", fontSize: "xs", color: "site.muted" })}>
                  <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", color: "site.primary" })}>{pad(i + 1)}</span>
                  <span className={css({ truncate: true })}>{img.alt}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {open !== null && portalRef?.current && createPortal(<Lightbox images={images} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />, portalRef.current)}
    </section>
  );
}

function Lightbox({ images, index, onIndex, onClose }: { images: { src: string; alt: string }[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const n = images.length;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % n);
      if (e.key === "ArrowLeft") onIndex((index - 1 + n) % n);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [index, n, onClose, onIndex]);
  const img = images[index];
  const nav = css({ display: "grid", placeItems: "center", w: "12", h: "12", rounded: "full", cursor: "pointer", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.5)", color: "white", _hover: { bg: "rgba(255,255,255,.12)" } });
  return (
    <div role="dialog" aria-modal="true" aria-label="Photo" className={css({ position: "fixed", inset: "0", zIndex: "50", bg: "rgba(10,9,8,.94)", display: "flex", flexDir: "column", animation: "fadeIn .2s ease", ...calm })}>
      <div className={css({ display: "flex", alignItems: "center", justifyContent: "space-between", h: "16", px: { base: "4", md: "8" }, color: "white", fontSize: "sm" })}>
        <span className={css({ fontVariantNumeric: "tabular-nums" })}>
          {pad(index + 1)} / {pad(n)}
        </span>
        <button type="button" autoFocus onClick={onClose} aria-label="Close" className={nav}>
          <CloseIcon size={18} />
        </button>
      </div>
      <div className={css({ flex: "1", minH: "0", display: "grid", placeItems: "center", px: { base: "4", md: "24" }, position: "relative" })}>
        <img key={img.src} src={resized(img.src, 1800)} alt={img.alt} className={css({ maxW: "full", maxH: "full", objectFit: "contain", animation: "fadeIn .35s ease", ...calm })} />
        {n > 1 && (
          <>
            <button type="button" onClick={() => onIndex((index - 1 + n) % n)} aria-label="Previous photo" className={cx(nav, css({ position: "absolute", left: { base: "3", md: "8" }, top: "50%", transform: "translateY(-50%)" }))}>
              <ArrowLeftIcon size={18} />
            </button>
            <button type="button" onClick={() => onIndex((index + 1) % n)} aria-label="Next photo" className={cx(nav, css({ position: "absolute", right: { base: "3", md: "8" }, top: "50%", transform: "translateY(-50%) rotate(180deg)" }))}>
              <ArrowLeftIcon size={18} />
            </button>
          </>
        )}
      </div>
      <p className={css({ textAlign: "center", color: "rgba(255,255,255,.75)", fontSize: "sm", py: "5", px: "4" })}>{img.alt}</p>
    </div>
  );
}

/** One review at a time, large, with a counter; the Reviews page lists them all. */
export function FolioReviews({ section, grid = false }: { section: SectionOf<"testimonials">; grid?: boolean }) {
  const num = useFolioNum("testimonials");
  const [i, setI] = useState(0);
  const items = section.items;
  if (!items.length) return null;
  const n = items.length;
  const quoteText = css(headingStyle, { fontSize: "clamp(1.6rem, 2.7vw, 2.5rem)", lineHeight: "1.22", color: "site.text", textWrap: "pretty" });
  return (
    <section id={section.id} {...stage({ src: section.image, num, title: stageLabel.testimonials!, root: true })} className={wrap}>
      <div className={inner}>
        {section.heading && <FolioHead num={num} eyebrow="Reviews" heading={section.heading} />}
        {grid ? (
          <ol>
            {items.map((t, k) => (
              <li key={k} data-reveal className={css({ py: "8", borderTopWidth: "1px", borderColor: "site.border", display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: "6" })}>
                <span className={css({ fontFamily: "siteHeading", fontStyle: "italic", color: "site.primary", fontSize: "xl" })}>{pad(k + 1)}</span>
                <figure>
                  <blockquote className={quoteText}>{t.quote}</blockquote>
                  <figcaption className={css({ mt: "4", fontSize: "sm", color: "site.muted" })}>{t.author}</figcaption>
                </figure>
              </li>
            ))}
          </ol>
        ) : (
          <div data-reveal>
            <figure key={i} className={css({ minH: { md: "16rem" }, animation: "fadeIn .5s ease", ...calm })}>
              <span aria-hidden className={css(headingStyle, { display: "block", fontSize: "7rem", lineHeight: "0.6", color: "site.primary", h: "12", fontStyle: "italic" })}>
                “
              </span>
              <blockquote className={quoteText}>{items[i].quote}</blockquote>
              <figcaption className={css({ mt: "6", display: "flex", alignItems: "center", gap: "3", fontSize: "sm", color: "site.muted" })}>
                <span aria-hidden className={css({ w: "8", h: "1px", bg: "currentColor" })} />
                {items[i].author}
              </figcaption>
            </figure>
            {n > 1 && (
              <div className={css({ mt: "10", display: "flex", alignItems: "center", gap: "5" })}>
                <span className={css({ fontVariantNumeric: "tabular-nums", fontSize: "sm", color: "site.muted" })}>
                  <span className={css({ color: "site.text", fontWeight: "600" })}>{pad(i + 1)}</span> / {pad(n)}
                </span>
                <span aria-hidden className={css({ flex: "1", h: "1px", bg: "site.border", position: "relative" })}>
                  <span style={{ width: `${((i + 1) / n) * 100}%` }} className={css({ position: "absolute", left: "0", top: "0", h: "1px", bg: "site.text", transition: "width .5s cubic-bezier(.2,.7,.2,1)", ...calm })} />
                </span>
                <div className={css({ display: "flex", gap: "2" })}>
                  {[
                    { label: "Previous review", go: (i - 1 + n) % n, flip: false },
                    { label: "Next review", go: (i + 1) % n, flip: true },
                  ].map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      aria-label={b.label}
                      onClick={() => setI(b.go)}
                      className={cx(
                        css({ display: "grid", placeItems: "center", w: "11", h: "11", rounded: "full", cursor: "pointer", boxShadow: "inset 0 0 0 1px var(--colors-site-border)", transition: "box-shadow .2s", _hover: { boxShadow: "inset 0 0 0 1px var(--colors-site-text)" } }),
                        b.flip && css({ transform: "rotate(180deg)" }),
                      )}
                    >
                      <ArrowLeftIcon size={16} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** The booking form, ruled, in the column. Without a way to book it is a plain call to action. */
export function FolioBooking({ section }: { section: SectionOf<"cta"> }) {
  const { site } = useSite();
  const links = useSiteLinks();
  const num = useFolioNum("cta");
  const book = canReserve(site);
  return (
    <section id={section.id} {...stage({ src: section.image, num, title: book ? stageLabel.cta! : section.heading, root: true })} className={wrap}>
      <div className={inner}>
        <FolioHead num={num} eyebrow={book ? "Reservations" : "Order"} heading={section.heading} text={section.text} />
        <Plate src={section.image} ratio="16 / 9" className={css({ mb: "8" })} />
        {book ? (
          <div data-reveal className={css({ borderTopWidth: "1px", borderBottomWidth: "1px", borderColor: "site.text", py: { base: "7", md: "10" } })}>
            <ReservationForm />
          </div>
        ) : (
          <a data-reveal href={links.menu} className={siteButton({ size: "lg" })}>
            {section.ctaLabel || "See the menu"}
          </a>
        )}
      </div>
    </section>
  );
}

export function FolioContact({ section }: { section: SectionOf<"contact"> }) {
  const { site } = useSite();
  const num = useFolioNum("contact");
  const row = css({ display: "grid", gridTemplateColumns: { base: "1fr", sm: "9rem minmax(0, 1fr)" }, gap: { base: "1.5", sm: "6" }, py: "5", borderBottomWidth: "1px", borderColor: "site.border" });
  const dt = css({ fontSize: "xs", fontWeight: "600", letterSpacing: "0.22em", textTransform: "uppercase", color: "site.muted", pt: "1" });
  const link = css({ fontWeight: "600", _hover: { color: "site.primary" } });
  return (
    <section id={section.id} {...stage({ src: "", num, title: stageLabel.contact!, root: true })} className={wrap}>
      <div className={inner}>
        {section.heading && <FolioHead num={num} eyebrow="Visit" heading={section.heading} />}
        <dl data-reveal className={css({ borderTopWidth: "1px", borderColor: "site.border" })}>
          {section.address && (
            <div className={row}>
              <dt className={dt}>Address</dt>
              <dd>
                <p className={css({ whiteSpace: "pre-line", fontSize: "lg", lineHeight: "1.5" })}>{section.address}</p>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(section.address)}`} target="_blank" rel="noreferrer" className={css({ display: "inline-block", mt: "2", fontSize: "sm", fontWeight: "600", color: "site.primary", textDecoration: "underline", textUnderlineOffset: "4px" })}>
                  Get directions
                </a>
              </dd>
            </div>
          )}
          {(section.phone || section.whatsapp || section.email) && (
            <div className={row}>
              <dt className={dt}>Reach us</dt>
              <dd className={css({ display: "flex", flexDir: "column", gap: "1.5", alignItems: "flex-start" })}>
                {section.phone && (
                  <a href={`tel:${section.phone.replace(/[^\d+]/g, "")}`} className={link}>
                    {section.phone}
                  </a>
                )}
                {section.whatsapp && (
                  <a href={`https://wa.me/${section.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className={link}>
                    WhatsApp us
                  </a>
                )}
                {section.email && (
                  <a href={`mailto:${section.email}`} className={cx(link, css({ wordBreak: "break-all" }))}>
                    {section.email}
                  </a>
                )}
              </dd>
            </div>
          )}
          {section.hours.length > 0 && (
            <div className={row}>
              <dt className={dt}>Hours</dt>
              <dd>
                <ul className={css({ display: "grid", gap: "2" })}>
                  {section.hours.map((h, i) => (
                    <li key={i} className={css({ display: "flex", justifyContent: "space-between", gap: "4", maxW: "26rem" })}>
                      <span className={css({ color: "site.muted" })}>{h.days}</span>
                      <span className={css({ fontWeight: "600", fontVariantNumeric: "tabular-nums", textAlign: "right" })}>{h.time}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {site.social && Object.values(site.social).some(Boolean) && (
            <div className={row}>
              <dt className={dt}>Follow</dt>
              <dd>
                <SocialLinks social={site.social} />
              </dd>
            </div>
          )}
        </dl>
        {section.showMap !== false && section.address && (
          <div data-reveal className={css({ mt: "8", aspectRatio: { base: "4 / 3", md: "16 / 9" }, overflow: "hidden", rounded: "min(var(--radii-site), 6px)", bg: "site.surface", "& iframe": { filter: "grayscale(.6) contrast(1.05)" } })}>
            <iframe title={`Map of ${site.name}`} src={`https://www.google.com/maps?q=${encodeURIComponent(section.address.replace(/\n/g, ", "))}&output=embed`} loading="lazy" className={css({ w: "full", h: "full", border: "0" })} />
          </div>
        )}
      </div>
    </section>
  );
}
